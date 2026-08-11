const ApiError = require("../utils/ApiError");
const env = require("../config/env");

function notFoundHandler(req, res) {
  res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.originalUrl}` } });
}
 
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: { message: err.message, details: err.details || undefined },
    });
  }

  // MySQL duplicate key, FK violation, etc.
  if (err && err.code === "ER_DUP_ENTRY") {
    return res.status(409).json({ error: { message: "Duplicate entry" } });
  }
  if (err && (err.code === "ER_NO_REFERENCED_ROW" || err.code === "ER_NO_REFERENCED_ROW_2")) {
    return res.status(400).json({ error: { message: "Referenced record does not exist" } });
  }

  console.error(err);
  res.status(500).json({
    error: {
      message: "Internal server error",
      stack: env.NODE_ENV === "development" ? err.stack : undefined,
    },
  });
}

module.exports = { notFoundHandler, errorHandler };
