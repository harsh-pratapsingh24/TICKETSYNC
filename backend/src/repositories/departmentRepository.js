const { query } = require("../config/db");
const { newId } = require("../utils/ids");

async function listByTenant(tenantId) {
  return query(`SELECT * FROM departments WHERE tenant_id = ? ORDER BY name`, [tenantId]);
}

async function findById(id) {
  const rows = await query(`SELECT * FROM departments WHERE id = ? LIMIT 1`, [id]);
  return rows[0] || null;
} 

async function create({ tenantId, name, code, description = null }) {
  const id = newId();
  await query(
    `INSERT INTO departments (id, tenant_id, name, code, description) VALUES (?, ?, ?, ?, ?)`,
    [id, tenantId, name, code, description]
  );
  return findById(id);
}

module.exports = { listByTenant, findById, create };
