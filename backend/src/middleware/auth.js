const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { verifyAppToken } = require("../utils/jwt");
const { toApiRole } = require("../utils/roleMap");
const userRepository = require("../repositories/userRepository");
 
/**
 * App JWT authentication.
 * Sets req.user = { id, tenantId, role, email, name, departmentId }
 */
const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw ApiError.unauthorized("Missing bearer token");
  }

  const appPayload = verifyAppToken(token);
  if (appPayload?.sub) {
    const user = await userRepository.findById(appPayload.sub);
    if (!user || user.status !== "Active") throw ApiError.unauthorized("Account is not active");
    req.user = toReqUser(user);
    return next();
  }

  throw ApiError.unauthorized("Invalid or expired token");
});

function toReqUser(user) {
  return {
    id: user.id,
    tenantId: user.tenant_id,
    role: toApiRole(user.role),
    email: user.email,
    name: user.name,
    departmentId: user.department_id,
  };
}

module.exports = { authenticate, toReqUser };
