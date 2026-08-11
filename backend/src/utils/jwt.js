const jwt = require("jsonwebtoken");
const env = require("../config/env");

/** Issues our own app-level JWT (used by the static site once it's wired up, and usable by any client). */
function signAppToken(payload) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}
 
/** Returns decoded payload, or null if invalid/expired. Never throws. */
function verifyAppToken(token) {
  try {
    return jwt.verify(token, env.JWT_SECRET);
  } catch (err) {
    return null;
  }
}

module.exports = { signAppToken, verifyAppToken };
