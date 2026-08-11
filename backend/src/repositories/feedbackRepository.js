const { query } = require("../config/db");
const { newId } = require("../utils/ids");

async function findByTicket(ticketId) {
  const rows = await query(`SELECT * FROM feedback WHERE ticket_id = ? LIMIT 1`, [ticketId]);
  return rows[0] || null;
}

async function create({ ticketId, submittedBy, rating, comments = null }) {
  const id = newId();
  await query(
    `INSERT INTO feedback (id, ticket_id, submitted_by, rating, comments) VALUES (?, ?, ?, ?, ?)`,
    [id, ticketId, submittedBy, rating, comments]
  ); 
  return findByTicket(ticketId);
}

module.exports = { findByTicket, create };
