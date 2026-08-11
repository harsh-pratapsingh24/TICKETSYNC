const { query } = require("../config/db");
const { newId } = require("../utils/ids");
const { toDbRole } = require("../utils/roleMap");

const BASE_SELECT = `
  SELECT id, tenant_id, password_hash, name, email, phone, role,
         department_id, status, created_at, updated_at
  FROM users
`; 

async function findById(id) {
  const rows = await query(`${BASE_SELECT} WHERE id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

async function findByTenantEmail(tenantId, email) {
  const rows = await query(`${BASE_SELECT} WHERE tenant_id = ? AND email = ? LIMIT 1`, [tenantId, email]);
  return rows[0] || null;
}

async function listByRole(tenantId, dbRole, { departmentId } = {}) {
  if (departmentId) {
    return query(`${BASE_SELECT} WHERE tenant_id = ? AND role = ? AND department_id = ? ORDER BY name`, [
      tenantId,
      dbRole,
      departmentId,
    ]);
  }
  return query(`${BASE_SELECT} WHERE tenant_id = ? AND role = ? ORDER BY name`, [tenantId, dbRole]);
}

async function createLocalUser({ tenantId, name, email, phone = null, role, departmentId = null, passwordHash }) {
  const id = newId();
  await query(
    `INSERT INTO users (id, tenant_id, password_hash, name, email, phone, role, department_id, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Active')`,
    [id, tenantId, passwordHash, name, email, phone, toDbRole(role) || role, departmentId]
  );
  return findById(id);
}

async function updateRole(id, apiRole) {
  const dbRole = toDbRole(apiRole);
  if (!dbRole) throw new Error(`Unknown role: ${apiRole}`);
  await query(`UPDATE users SET role = ?, department_id = COALESCE(?, department_id) WHERE id = ?`, [
    dbRole,
    null,
    id,
  ]);
  return findById(id);
}

async function assignDepartment(id, departmentId) {
  await query(`UPDATE users SET department_id = ? WHERE id = ?`, [departmentId, id]);
  return findById(id);
}

module.exports = {
  findById,
  findByTenantEmail,
  listByRole,
  createLocalUser,
  updateRole,
  assignDepartment,
};
