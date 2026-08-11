const asyncHandler = require("../utils/asyncHandler");
const { validate } = require("../validators/validate");
const { parsePagination } = require("../utils/pagination");
const ticketService = require("../services/ticketService");

// GET /api/tickets
const list = asyncHandler(async (req, res) => {
  const { limit, offset, page } = parsePagination(req.query);
  const { tickets, total } = await ticketService.listTickets(req.user, {
    status: req.query.status,
    priority: req.query.priority,
    category: req.query.category,
    departmentId: req.query.departmentId, 
    slaStatus: req.query.slaStatus,
    search: req.query.search,
    limit,
    offset,
  });
  res.json({ tickets, total, page, limit });
});

// GET /api/tickets/:id
const detail = asyncHandler(async (req, res) => {
  const ticket = await ticketService.getTicketDetail(req.params.id, req.user);
  res.json({ ticket });
});

// POST /api/tickets  -- raise-complaint.html / raise-complaint flow
const create = asyncHandler(async (req, res) => {
  const body = validate(req.body, {
    title: { required: true, type: "string", maxLength: 255 },
    description: { required: true, type: "string" },
    category: { required: false, type: "string" },
    categoryId: { required: false, type: "string" },
    subcategory: { required: false, type: "string" },
    priority: { required: false, oneOf: ["Low", "Medium", "High"] },
  });
  if (!body.category && !body.categoryId) {
    return res.status(400).json({ error: { message: "Either category or categoryId is required" } });
  }
  const ticket = await ticketService.createTicket(req.user, body);
  res.status(201).json({ ticket });
});

// PATCH /api/tickets/:id/status  -- Staff/Admin
const changeStatus = asyncHandler(async (req, res) => {
  const body = validate(req.body, {
    status: { required: true, oneOf: ["Open", "In Progress", "Waiting", "Resolved", "Closed"] },
    resolutionSummary: { required: false, type: "string" },
  });
  const ticket = await ticketService.changeStatus(req.params.id, req.user, body);
  res.json({ ticket });
});

// PATCH /api/tickets/:id/assign  -- Admin
const assign = asyncHandler(async (req, res) => {
  const body = validate(req.body, { assignedTo: { required: true, type: "string" } });
  const ticket = await ticketService.assignTicket(req.params.id, req.user, body);
  res.json({ ticket });
});

// POST /api/tickets/:id/comments
const addComment = asyncHandler(async (req, res) => {
  const body = validate(req.body, { message: { required: true, type: "string" } });
  const result = await ticketService.addComment(req.params.id, req.user, body);
  res.status(201).json(result);
});

// POST /api/tickets/:id/feedback
const addFeedback = asyncHandler(async (req, res) => {
  const body = validate(req.body, {
    rating: { required: true, type: "number" },
    comments: { required: false, type: "string" },
  });
  if (body.rating < 1 || body.rating > 5) {
    return res.status(400).json({ error: { message: "rating must be between 1 and 5" } });
  }
  const feedback = await ticketService.addFeedback(req.params.id, req.user, body);
  res.status(201).json({ feedback });
});

module.exports = { list, detail, create, changeStatus, assign, addComment, addFeedback };
