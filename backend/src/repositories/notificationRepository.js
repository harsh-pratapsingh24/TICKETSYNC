const { query } = require("../config/db");
const { newId } = require("../utils/ids");

async function listByUser(userId, { unreadOnly = false } = {}) {
  if (unreadOnly) {
    return query(
      `SELECT * FROM notifications WHERE user_id = ? AND is_read = 0 ORDER BY created_at DESC`,
      [userId]
    );
  }
  return query(`SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 100`, [userId]);
}
 
async function create({ tenantId, userId, ticketId = null, type, title, message }) {
  const id = newId();
  await query(
    `INSERT INTO notifications (id, tenant_id, user_id, ticket_id, type, title, message, is_read)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
    [id, tenantId, userId, ticketId, type, title, message]
  );
  return id;
}

async function markRead(id, userId) {
  await query(`UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?`, [id, userId]);
}

async function markAllRead(userId) {
  await query(`UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0`, [userId]);
}

module.exports = { listByUser, create, markRead, markAllRead };
