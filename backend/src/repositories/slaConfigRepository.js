const { query } = require("../config/db");

async function findByCategoryAndPriority(categoryId, priority) {
  const rows = await query(
    `SELECT * FROM sla_configs WHERE category_id = ? AND priority = ? LIMIT 1`,
    [categoryId, priority]
  );
  return rows[0] || null;
}
 
async function listByTenant(tenantId) {
  return query(
    `SELECT s.*, c.name AS category_name, c.department_id
     FROM sla_configs s
     JOIN categories c ON c.id = s.category_id
     WHERE s.tenant_id = ?
     ORDER BY c.name, FIELD(s.priority, 'High','Medium','Low')`,
    [tenantId]
  );
}

module.exports = { findByCategoryAndPriority, listByTenant };
