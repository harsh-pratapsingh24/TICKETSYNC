const ApiError = require("../utils/ApiError");
const ticketRepository = require("../repositories/ticketRepository");
const categoryRepository = require("../repositories/categoryRepository");
const departmentRepository = require("../repositories/departmentRepository");
const slaConfigRepository = require("../repositories/slaConfigRepository");
const ticketEventRepository = require("../repositories/ticketEventRepository");
const attachmentRepository = require("../repositories/attachmentRepository");
const feedbackRepository = require("../repositories/feedbackRepository");
const userRepository = require("../repositories/userRepository");
const notificationService = require("./notificationService");
const { nextTicketNumber } = require("../utils/ticketNumber");
const { computeDueAt, computeSlaStatus } = require("../utils/sla");
const { toApiRole } = require("../utils/roleMap");
 
const ALLOWED_TRANSITIONS = {
  Open: ["In Progress", "Waiting", "Closed"],
  "In Progress": ["Waiting", "Resolved", "Closed"],
  Waiting: ["In Progress", "Resolved", "Closed"],
  Resolved: ["Closed", "In Progress"], // reopen
  Closed: [],
};

/** Re-derives sla_status from the live clock; persists it if it changed (cheap self-healing instead of a cron job). */
async function refreshSlaStatus(ticketRow) {
  if (["Resolved", "Closed"].includes(ticketRow.status)) return ticketRow;
  const category = await categoryRepository.findById(ticketRow.category_id);
  const slaConfig = category ? await slaConfigRepository.findByCategoryAndPriority(category.id, ticketRow.priority) : null;
  const warningThresholdHours = slaConfig?.warning_threshold ?? 12;

  const freshStatus = computeSlaStatus({
    status: ticketRow.status,
    dueAt: ticketRow.sla_due_at,
    warningThresholdHours,
  });

  if (freshStatus !== ticketRow.sla_status) {
    await ticketRepository.updateSlaStatus(ticketRow.id, freshStatus);
    ticketRow.sla_status = freshStatus;
  }
  return ticketRow;
}

async function getTicketDetail(ticketId, reqUser) {
  let ticket = await ticketRepository.findById(ticketId);
  if (!ticket) throw ApiError.notFound("Ticket not found");
  assertCanView(ticket, reqUser);
  ticket = await refreshSlaStatus(ticket);

  const [events, attachments, feedback] = await Promise.all([
    ticketEventRepository.listByTicket(ticketId),
    attachmentRepository.listByTicket(ticketId),
    feedbackRepository.findByTicket(ticketId),
  ]);

  return {
    ...ticketRepository.toApiShape(ticket),
    events: events.map((e) => ({
      id: e.id,
      type: e.event_type,
      description: e.description,
      userName: e.user_name,
      userRole: toApiRole(e.user_role),
      createdAt: e.created_at,
    })),
    attachments: attachments.map((a) => ({
      id: a.id,
      fileName: a.file_name,
      fileUrl: a.file_url,
      fileType: a.file_type,
      fileSize: a.file_size,
      createdAt: a.created_at,
    })),
    feedback: feedback
      ? { rating: feedback.rating, comments: feedback.comments, createdAt: feedback.created_at }
      : null,
  };
}

function assertCanView(ticket, reqUser) {
  if (reqUser.role === "ADMIN") return;
  if (reqUser.role === "USER" && ticket.created_by === reqUser.id) return;
  if (reqUser.role === "STAFF" && (ticket.assigned_to === reqUser.id || ticket.department_id === reqUser.departmentId)) return;
  throw ApiError.forbidden("You do not have access to this ticket");
}

async function listTickets(reqUser, queryFilters) {
  const { rows, total } = await ticketRepository.listForUser({
    tenantId: reqUser.tenantId,
    apiRole: reqUser.role,
    userId: reqUser.id,
    departmentId: reqUser.departmentId,
    filters: queryFilters,
  });

  const refreshed = await Promise.all(rows.map((r) => refreshSlaStatus(r)));
  return { tickets: refreshed.map(ticketRepository.toApiShape), total };
}

/** Raise a complaint. Accepts either a categoryId or a category name (static site sends a name string). */
async function createTicket(reqUser, { title, description, category, categoryId, subcategory, priority }) {
  const resolvedCategory = categoryId
    ? await categoryRepository.findById(categoryId)
    : await categoryRepository.findByName(reqUser.tenantId, category);

  if (!resolvedCategory) throw ApiError.badRequest("Unknown category");

  const finalPriority = priority || resolvedCategory.priority || "Medium";
  const slaConfig = await slaConfigRepository.findByCategoryAndPriority(resolvedCategory.id, finalPriority);
  if (!slaConfig) throw ApiError.badRequest("No SLA rule configured for this category/priority combination");

  const dueAt = computeDueAt(slaConfig.resolution_time);
  const ticketNumber = await nextTicketNumber(reqUser.tenantId);

  const ticket = await ticketRepository.create({
    tenantId: reqUser.tenantId,
    ticketNumber,
    title,
    createdBy: reqUser.id,
    departmentId: resolvedCategory.department_id,
    categoryId: resolvedCategory.id,
    subcategory: subcategory || null,
    priority: finalPriority,
    description,
    slaDueAt: dueAt,
  });

  await ticketEventRepository.create({
    ticketId: ticket.id,
    userId: reqUser.id,
    eventType: "Created",
    description: `Ticket created by ${reqUser.name}`,
  });

  return ticketRepository.toApiShape(ticket);
}

async function changeStatus(ticketId, reqUser, { status, resolutionSummary }) {
  const ticket = await ticketRepository.findById(ticketId);
  if (!ticket) throw ApiError.notFound("Ticket not found");
  if (reqUser.role === "USER") throw ApiError.forbidden("Students cannot change ticket status");
  if (reqUser.role === "STAFF" && ticket.assigned_to !== reqUser.id) {
    throw ApiError.forbidden("You can only update tickets assigned to you");
  }

  const allowed = ALLOWED_TRANSITIONS[ticket.status] || [];
  if (!allowed.includes(status)) {
    throw ApiError.badRequest(`Cannot move ticket from ${ticket.status} to ${status}`);
  }

  const now = new Date();
  const resolvedAt = status === "Resolved" ? now : status === "Closed" && ticket.status !== "Resolved" ? now : ticket.resolved_at;
  const closedAt = status === "Closed" ? now : null;
  const slaStatus = status === "Resolved" || status === "Closed" ? ticket.sla_status : undefined;

  const updated = await ticketRepository.updateStatus(ticketId, {
    status,
    resolutionSummary,
    resolvedAt,
    closedAt,
    slaStatus,
  });

  await ticketEventRepository.create({
    ticketId,
    userId: reqUser.id,
    eventType: status === "Resolved" ? "Resolved" : status === "Closed" ? "Closed" : "Status Changed",
    description: `Status changed to ${status}`,
  });

  await notificationService.notify({
    tenantId: reqUser.tenantId,
    userId: ticket.created_by,
    ticketId,
    type: "ticket_update",
    title: `Ticket ${status}`,
    message: `Your ticket ${ticket.ticket_number} is now ${status}.`,
  });

  return ticketRepository.toApiShape(updated);
}

async function assignTicket(ticketId, reqUser, { assignedTo }) {
  if (reqUser.role !== "ADMIN") throw ApiError.forbidden("Only admins can assign tickets");
  const ticket = await ticketRepository.findById(ticketId);
  if (!ticket) throw ApiError.notFound("Ticket not found");

  const staffUser = await userRepository.findById(assignedTo);
  if (!staffUser || toApiRole(staffUser.role) !== "STAFF") {
    throw ApiError.badRequest("assignedTo must be an existing staff member");
  }

  const updated = await ticketRepository.assign(ticketId, assignedTo);

  await ticketEventRepository.create({
    ticketId,
    userId: reqUser.id,
    eventType: "Assigned",
    description: `Assigned to ${staffUser.name}`,
  });

  await notificationService.notify({
    tenantId: reqUser.tenantId,
    userId: assignedTo,
    ticketId,
    type: "ticket_assigned",
    title: "Ticket Assigned",
    message: `Ticket ${ticket.ticket_number} has been assigned to you.`,
  });

  return ticketRepository.toApiShape(updated);
}

async function addComment(ticketId, reqUser, { message }) {
  const ticket = await ticketRepository.findById(ticketId);
  if (!ticket) throw ApiError.notFound("Ticket not found");
  assertCanView(ticket, reqUser);

  const eventId = await ticketEventRepository.create({
    ticketId,
    userId: reqUser.id,
    eventType: "Commented",
    description: message,
  });
  return { id: eventId };
}

async function addAttachment(ticketId, reqUser, { fileName, fileUrl, fileType, fileSize }) {
  const ticket = await ticketRepository.findById(ticketId);
  if (!ticket) throw ApiError.notFound("Ticket not found");
  assertCanView(ticket, reqUser);

  const id = await attachmentRepository.create({
    ticketId,
    uploadedBy: reqUser.id,
    fileName,
    fileUrl,
    fileType,
    fileSize,
  });
  return { id };
}

async function addFeedback(ticketId, reqUser, { rating, comments }) {
  const ticket = await ticketRepository.findById(ticketId);
  if (!ticket) throw ApiError.notFound("Ticket not found");
  if (ticket.created_by !== reqUser.id) throw ApiError.forbidden("Only the ticket creator can leave feedback");
  if (!["Resolved", "Closed"].includes(ticket.status)) {
    throw ApiError.badRequest("Feedback can only be left once a ticket is resolved or closed");
  }
  const existing = await feedbackRepository.findByTicket(ticketId);
  if (existing) throw ApiError.conflict("Feedback has already been submitted for this ticket");

  return feedbackRepository.create({ ticketId, submittedBy: reqUser.id, rating, comments });
}

module.exports = {
  listTickets,
  getTicketDetail,
  createTicket,
  changeStatus,
  assignTicket,
  addComment,
  addAttachment,
  addFeedback,
};
