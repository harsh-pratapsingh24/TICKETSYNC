const ApiError = require("../utils/ApiError");

/** requireRole('ADMIN'), requireRole('ADMIN', 'STAFF'), etc. Must run after authenticate. */
function requireRole(...allowedRoles) {
  return function (req, res, next) {
    if (!req.user) return next(ApiError.unauthorized());
    if (!allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden(`Requires role: ${allowedRoles.join(" or ")}`));
    }
    next();
  }; 
}

module.exports = requireRole;
