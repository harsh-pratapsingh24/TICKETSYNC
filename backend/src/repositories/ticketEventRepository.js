const { query } = require("../config/db");
const { newId } = require("../utils/ids");

async function listByTicket(ticketId) {
  return query(
    `SELECT e.*, u.name AS user_name, u.role AS user_role
     FROM ticket_events e
     JOIN users u ON u.id = e.user_id
     WHERE e.ticket_id = ?
     ORDER BY e.created_at ASC`,
    [ticketId]
  );
} 

async function create({ ticketId, userId, eventType, description = null }) {
  const id = newId();
  await query(
    `INSERT INTO ticket_events (id, ticket_id, user_id, event_type, description) VALUES (?, ?, ?, ?, ?)`,
    [id, ticketId, userId, eventType, description]
  );
  return id;
}

module.exports = { listByTicket, create };
