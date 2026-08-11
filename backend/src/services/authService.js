const ApiError = require("../utils/ApiError");
const { hashPassword, verifyPassword } = require("../utils/password");
const { signAppToken } = require("../utils/jwt");
const { toApiRole } = require("../utils/roleMap");
const userRepository = require("../repositories/userRepository");
const tenantRepository = require("../repositories/tenantRepository");
const departmentRepository = require("../repositories/departmentRepository");
const env = require("../config/env");

function slugify(name) {
  return String(name) 
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80) || `institution-${Date.now()}`;
}

function toPublicUser(user) {
  return {
    id: user.id,
    tenantId: user.tenant_id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: toApiRole(user.role),
    departmentId: user.department_id,
    status: user.status,
  };
}

/** Used by the static site's plain sign-in form and the admin sign-in tab. */
async function login({ email, password, requireRole = null }) {
  // Local accounts are looked up across tenants by email since the static
  // site's login form has no tenant/institution selector.
  const candidates = await userRepository.findByTenantEmail(env.DEFAULT_TENANT_ID, email);
  const user = candidates;
  if (!user || !user.password_hash) {
    throw ApiError.unauthorized("Invalid email or password");
  }
  const ok = await verifyPassword(password, user.password_hash);
  if (!ok) throw ApiError.unauthorized("Invalid email or password");
  if (user.status !== "Active") throw ApiError.forbidden("Account is not active");

  const apiRole = toApiRole(user.role);
  if (requireRole && apiRole !== requireRole) {
    throw ApiError.forbidden(`This account is not a ${requireRole.toLowerCase()} account`);
  }

  const token = signAppToken({ sub: user.id, tenantId: user.tenant_id, role: apiRole });
  return { token, user: toPublicUser(user) };
}

/** Institution ("Create Institution") signup — creates a tenant, its Admin user, and default departments/categories are assumed pre-seeded per tenant in a fuller build; here we create the minimum needed to log in immediately. */
async function registerInstitution({ fullName, email, password, institutionName }) {
  const existingTenant = await tenantRepository.findBySlug(slugify(institutionName));
  const tenant = existingTenant || (await tenantRepository.create({ name: institutionName, slug: slugify(institutionName) }));

  const existingUser = await userRepository.findByTenantEmail(tenant.id, email);
  if (existingUser) throw ApiError.conflict("An account with this email already exists for this institution");

  // Every new tenant gets a starter department so the admin isn't stuck with an empty dropdown.
  const departments = await departmentRepository.listByTenant(tenant.id);
  if (departments.length === 0) {
    await departmentRepository.create({ tenantId: tenant.id, name: "General Services", code: "OTHER" });
  }

  const passwordHash = await hashPassword(password);
  const user = await userRepository.createLocalUser({
    tenantId: tenant.id,
    name: fullName,
    email,
    role: "ADMIN",
    passwordHash,
  });

  const token = signAppToken({ sub: user.id, tenantId: user.tenant_id, role: "ADMIN" });
  return { token, user: toPublicUser(user), tenant };
}

/** Plain student/user self-registration (used by the React SignupPage.jsx flow, or a future static-site signup form). */
async function registerUser({ fullName, email, password, tenantId = env.DEFAULT_TENANT_ID }) {
  const existing = await userRepository.findByTenantEmail(tenantId, email);
  if (existing) throw ApiError.conflict("An account with this email already exists");

  const passwordHash = await hashPassword(password);
  const user = await userRepository.createLocalUser({
    tenantId,
    name: fullName,
    email,
    role: "USER",
    passwordHash,
  });

  const token = signAppToken({ sub: user.id, tenantId: user.tenant_id, role: "USER" });
  return { token, user: toPublicUser(user) };
}

async function me(reqUser) {
  const user = await userRepository.findById(reqUser.id);
  if (!user) throw ApiError.notFound("User not found");
  return toPublicUser(user);
}

module.exports = { login, registerInstitution, registerUser, me, toPublicUser };
