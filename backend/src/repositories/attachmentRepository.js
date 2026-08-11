const { query } = require("../config/db");
const { newId } = require("../utils/ids");

async function listByTicket(ticketId) {
  return query(`SELECT * FROM attachments WHERE ticket_id = ? ORDER BY created_at ASC`, [ticketId]);
}

async function create({ ticketId, uploadedBy, fileName, fileUrl, fileType = null, fileSize = null }) {
  const id = newId(); 
  await query(
    `INSERT INTO attachments (id, ticket_id, uploaded_by, file_name, file_url, file_type, file_size)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, ticketId, uploadedBy, fileName, fileUrl, fileType, fileSize]
  );
  return id;
}

module.exports = { listByTicket, create };
