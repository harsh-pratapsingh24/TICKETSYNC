const { query } = require("../config/db");

/** Generates the next REQxxx style ticket number for a tenant (e.g. REQ001, REQ006, ...). */
async function nextTicketNumber(tenantId) {
  const rows = await query(
    `SELECT ticket_number FROM tickets
     WHERE tenant_id = ?
     ORDER BY CAST(SUBSTRING(ticket_number, 4) AS UNSIGNED) DESC
     LIMIT 1`,
    [tenantId]
  ); 
  const last = rows[0]?.ticket_number;
  const lastNumber = last ? parseInt(last.replace(/\D/g, ""), 10) : 0;
  const next = (Number.isFinite(lastNumber) ? lastNumber : 0) + 1;
  return `REQ${String(next).padStart(3, "0")}`;
}

module.exports = { nextTicketNumber };
