const { query } = require("../config/db");
const { newId } = require("../utils/ids");

async function findById(id) {
  const rows = await query(`SELECT * FROM tenants WHERE id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

async function findBySlug(slug) {
  const rows = await query(`SELECT * FROM tenants WHERE slug = ? LIMIT 1`, [slug]);
  return rows[0] || null;
} 

async function create({ name, slug, domain = null }) {
  const id = newId();
  await query(
    `INSERT INTO tenants (id, name, slug, domain, status) VALUES (?, ?, ?, ?, 'Active')`,
    [id, name, slug, domain]
  );
  return findById(id);
}

module.exports = { findById, findBySlug, create };
