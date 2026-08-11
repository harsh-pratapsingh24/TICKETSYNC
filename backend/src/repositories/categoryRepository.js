const { query } = require("../config/db");

async function listByTenant(tenantId) {
  return query(
    `SELECT c.*, d.name AS department_name
     FROM categories c
     JOIN departments d ON d.id = c.department_id
     WHERE c.tenant_id = ? AND c.status = 'Active'
     ORDER BY c.name`,
    [tenantId]
  );
} 

async function findById(id) {
  const rows = await query(`SELECT * FROM categories WHERE id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

/** Case-insensitive lookup by name within a tenant — used when a ticket is created with a category name string. */
async function findByName(tenantId, name) {
  const rows = await query(
    `SELECT * FROM categories WHERE tenant_id = ? AND LOWER(name) = LOWER(?) LIMIT 1`,
    [tenantId, name]
  );
  return rows[0] || null;
}

module.exports = { listByTenant, findById, findByName };
