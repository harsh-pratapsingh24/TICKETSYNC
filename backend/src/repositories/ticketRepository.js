const { query } = require("../config/db");
const { newId } = require("../utils/ids");

const SELECT_WITH_JOINS = `
  SELECT
    t.id, t.tenant_id, t.ticket_number, t.title, t.created_by, t.department_id,
    t.category_id, t.subcategory, t.assigned_to, t.status, t.priority, t.sla_status,
    t.sla_due_at, t.resolved_at, t.closed_at, t.description, t.resolution_summary,
    t.created_at, t.updated_at,
    c.name AS category_name,
    d.name AS department_name,
    creator.name AS created_by_name,
    assignee.name AS assigned_to_name 
  FROM tickets t
  JOIN categories c ON c.id = t.category_id
  JOIN departments d ON d.id = t.department_id
  JOIN users creator ON creator.id = t.created_by
  LEFT JOIN users assignee ON assignee.id = t.assigned_to
`;

async function findById(id) {
  const rows = await query(`${SELECT_WITH_JOINS} WHERE t.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

/**
 * Role-aware listing:
 *  - USER   sees only tickets they created
 *  - STAFF  sees tickets assigned to them, plus unassigned tickets in their department
 *  - ADMIN  sees everything in the tenant
 * Extra filters: status, priority, category, department, search (title/ticket_number).
 */
async function listForUser({ tenantId, apiRole, userId, departmentId, filters = {} }) {
  const where = ["t.tenant_id = ?"];
  const params = [tenantId];

  if (apiRole === "USER") {
    where.push("t.created_by = ?");
    params.push(userId);
  } else if (apiRole === "STAFF") {
    if (departmentId) {
      where.push("(t.assigned_to = ? OR (t.assigned_to IS NULL AND t.department_id = ?))");
      params.push(userId, departmentId);
    } else {
      where.push("t.assigned_to = ?");
      params.push(userId);
    }
  }
  // ADMIN: no extra restriction.

  if (filters.status) {
    where.push("t.status = ?");
    params.push(filters.status);
  }
  if (filters.priority) {
    where.push("t.priority = ?");
    params.push(filters.priority);
  }
  if (filters.category) {
    where.push("c.name = ?");
    params.push(filters.category);
  }
  if (filters.departmentId) {
    where.push("t.department_id = ?");
    params.push(filters.departmentId);
  }
  if (filters.slaStatus) {
    where.push("t.sla_status = ?");
    params.push(filters.slaStatus);
  }
  if (filters.search) {
    where.push("(t.title LIKE ? OR t.ticket_number LIKE ?)");
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  const limit = filters.limit || 20;
  const offset = filters.offset || 0;

  const rows = await query(
    `${SELECT_WITH_JOINS} WHERE ${where.join(" AND ")} ORDER BY t.created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  const countRows = await query(
    `SELECT COUNT(*) AS total FROM tickets t JOIN categories c ON c.id = t.category_id WHERE ${where.join(" AND ")}`,
    params
  );
  return { rows, total: countRows[0]?.total || 0 };
}

async function create({
  tenantId,
  ticketNumber,
  title,
  createdBy,
  departmentId,
  categoryId,
  subcategory = null,
  priority,
  description,
  slaDueAt,
  slaStatus = "Within",
}) {
  const id = newId();
  await query(
    `INSERT INTO tickets (
       id, tenant_id, ticket_number, title, created_by, department_id, category_id,
       subcategory, assigned_to, status, priority, sla_status, sla_due_at,
       resolved_at, closed_at, description, resolution_summary
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, 'Open', ?, ?, ?, NULL, NULL, ?, NULL)`,
    [id, tenantId, ticketNumber, title, createdBy, departmentId, categoryId, subcategory, priority, slaStatus, slaDueAt, description]
  );
  return findById(id);
}

async function updateStatus(id, { status, resolutionSummary, resolvedAt, closedAt, slaStatus }) {
  await query(
    `UPDATE tickets
     SET status = ?,
         resolution_summary = COALESCE(?, resolution_summary),
         resolved_at = ?,
         closed_at = ?,
         sla_status = COALESCE(?, sla_status)
     WHERE id = ?`,
    [status, resolutionSummary ?? null, resolvedAt ?? null, closedAt ?? null, slaStatus ?? null, id]
  );
  return findById(id);
}

async function assign(id, assignedTo) {
  await query(`UPDATE tickets SET assigned_to = ?, status = IF(status = 'Open', 'In Progress', status) WHERE id = ?`, [
    assignedTo,
    id,
  ]);
  return findById(id);
}

async function updateSlaStatus(id, slaStatus) {
  await query(`UPDATE tickets SET sla_status = ? WHERE id = ?`, [slaStatus, id]);
}

/** Maps a DB row (with joins) to the shape src/data/seed.js already uses on the frontend. */
function toApiShape(row) {
  if (!row) return null;
  return {
    id: row.id,
    reqId: row.ticket_number,
    userId: row.created_by,
    userName: row.created_by_name,
    title: row.title,
    category: row.category_name,
    subcategory: row.subcategory,
    department: row.department_name,
    priority: row.priority,
    description: row.description,
    status: row.status,
    slaStatus: row.sla_status,
    assignedTo: row.assigned_to,
    assignedToName: row.assigned_to_name,
    deadline: row.sla_due_at,
    resolvedAt: row.resolved_at,
    closedAt: row.closed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    resolutionNotes: row.resolution_summary || "",
  };
}

module.exports = { findById, listForUser, create, updateStatus, assign, updateSlaStatus, toApiShape };
