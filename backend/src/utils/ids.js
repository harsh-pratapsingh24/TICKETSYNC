const crypto = require("crypto");

/** UUID v4 using Node's built-in crypto (no extra dependency). */
function newId() {
  return crypto.randomUUID();
}
 
module.exports = { newId };
