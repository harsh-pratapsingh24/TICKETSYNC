const ApiError = require("../utils/ApiError");

/**
 * Minimal dependency-free validator. Usage:
 *   validate(body, {
 *     title: { required: true, type: "string", maxLength: 255 },
 *     priority: { required: false, oneOf: ["Low", "Medium", "High"] },
 *   })
 * Throws ApiError.badRequest with all problems collected, or returns the body untouched.
 */
function validate(input, rules) { 
  const errors = [];
  const data = input || {};

  for (const [field, rule] of Object.entries(rules)) {
    const value = data[field];
    const present = value !== undefined && value !== null && value !== "";

    if (rule.required && !present) {
      errors.push(`${field} is required`);
      continue;
    }
    if (!present) continue;

    if (rule.type === "string" && typeof value !== "string") {
      errors.push(`${field} must be a string`);
    }
    if (rule.type === "number" && typeof value !== "number" && Number.isNaN(Number(value))) {
      errors.push(`${field} must be a number`);
    }
    if (rule.type === "string" && rule.maxLength && value.length > rule.maxLength) {
      errors.push(`${field} must be at most ${rule.maxLength} characters`);
    }
    if (rule.oneOf && !rule.oneOf.includes(value)) {
      errors.push(`${field} must be one of: ${rule.oneOf.join(", ")}`);
    }
    if (rule.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors.push(`${field} must be a valid email`);
    }
    if (rule.minLength && String(value).length < rule.minLength) {
      errors.push(`${field} must be at least ${rule.minLength} characters`);
    }
  }

  if (errors.length) {
    throw ApiError.badRequest("Validation failed", errors);
  }
  return data;
}

module.exports = { validate };
