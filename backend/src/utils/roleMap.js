// Single source of truth for translating between the DB's role enum and the
// role names both frontends actually use.
//
//   DB (users.role)     API-facing (matches src/utils/roles.js ROLES + seed.js)
//   'Student'       <->  'USER'
//   'Resolver'      <->  'STAFF'
//   'Admin'         <->  'ADMIN'

const DB_TO_API = { 
  Student: "USER",
  Resolver: "STAFF",
  Admin: "ADMIN",
};

const API_TO_DB = {
  USER: "Student",
  STAFF: "Resolver",
  ADMIN: "Admin",
};

function toApiRole(dbRole) {
  return DB_TO_API[dbRole] || null;
}

function toDbRole(apiRole) {
  const normalized = String(apiRole || "").toUpperCase();
  return API_TO_DB[normalized] || null;
}

module.exports = { toApiRole, toDbRole, DB_TO_API, API_TO_DB };
