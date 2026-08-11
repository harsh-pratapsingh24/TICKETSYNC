// Local (non-Firebase) password hashing for the static site's login form.
// Uses Node's built-in crypto.scrypt so no extra dependency (e.g. bcrypt) is
// required just to hash a password.
const crypto = require("crypto");
const { promisify } = require("util");

const scrypt = promisify(crypto.scrypt);
const KEY_LENGTH = 64;
 
async function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await scrypt(plainPassword, salt, KEY_LENGTH);
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

async function verifyPassword(plainPassword, storedHash) {
  if (!storedHash || !storedHash.startsWith("scrypt$")) return false;
  const [, salt, hashHex] = storedHash.split("$");
  if (!salt || !hashHex) return false;
  const derived = await scrypt(plainPassword, salt, KEY_LENGTH);
  const stored = Buffer.from(hashHex, "hex");
  if (stored.length !== derived.length) return false;
  return crypto.timingSafeEqual(stored, derived);
}

module.exports = { hashPassword, verifyPassword };
