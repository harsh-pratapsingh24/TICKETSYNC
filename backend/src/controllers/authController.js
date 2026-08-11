const asyncHandler = require("../utils/asyncHandler");
const { validate } = require("../validators/validate");
const authService = require("../services/authService");
const env = require("../config/env");

// POST /api/auth/login  (static site: login.html "Sign In" tab)
const login = asyncHandler(async (req, res) => {
  const body = validate(req.body, {
    email: { required: true, type: "string", email: true },
    password: { required: true, type: "string" },
  });
  const result = await authService.login({ email: body.email, password: body.password });
  res.json(result);
}); 

// POST /api/auth/admin-login  (static site: login.html "Admin Sign In" tab)
const adminLogin = asyncHandler(async (req, res) => {
  const body = validate(req.body, {
    email: { required: true, type: "string", email: true },
    password: { required: true, type: "string" },
  });
  const result = await authService.login({ email: body.email, password: body.password, requireRole: "ADMIN" });
  res.json(result);
});

// POST /api/auth/register-institution  (static site: signup.html "Create Institution")
const registerInstitution = asyncHandler(async (req, res) => {
  const body = validate(req.body, {
    fullName: { required: true, type: "string", maxLength: 255 },
    email: { required: true, type: "string", email: true },
    password: { required: true, type: "string", minLength: 6 },
    institutionName: { required: true, type: "string", maxLength: 255 },
  });
  const result = await authService.registerInstitution(body);
  res.status(201).json(result);
});

// POST /api/auth/register  (React app: SignupPage.jsx, or a future plain student signup on the static site)
const registerUser = asyncHandler(async (req, res) => {
  const body = validate(req.body, {
    fullName: { required: true, type: "string", maxLength: 255 },
    email: { required: true, type: "string", email: true },
    password: { required: true, type: "string", minLength: 6 },
  });
  const result = await authService.registerUser({ ...body, tenantId: env.DEFAULT_TENANT_ID });
  res.status(201).json(result);
});

// GET /api/auth/me  (both frontends: resolve current session -> role, used for routing)
const me = asyncHandler(async (req, res) => {
  const user = await authService.me(req.user);
  res.json({ user });
});

module.exports = { login, adminLogin, registerInstitution, registerUser, me };
