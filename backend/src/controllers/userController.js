const asyncHandler = require("../utils/asyncHandler");
const userRepository = require("../repositories/userRepository");
const { toApiRole } = require("../utils/roleMap");

// GET /api/users/staff  -- Admin-only: populates the "assign to" dropdown
const listStaff = asyncHandler(async (req, res) => {
  const staff = await userRepository.listByRole(req.user.tenantId, "Resolver", {
    departmentId: req.query.departmentId,
  });
  res.json({
    staff: staff.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email, 
      departmentId: u.department_id,
      role: toApiRole(u.role),
    })),
  });
});

module.exports = { listStaff };
