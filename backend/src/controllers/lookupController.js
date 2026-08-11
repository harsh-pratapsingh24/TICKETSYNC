const asyncHandler = require("../utils/asyncHandler");
const departmentRepository = require("../repositories/departmentRepository");
const categoryRepository = require("../repositories/categoryRepository");
const slaConfigRepository = require("../repositories/slaConfigRepository");

// GET /api/departments
const listDepartments = asyncHandler(async (req, res) => {
  const departments = await departmentRepository.listByTenant(req.user.tenantId);
  res.json({ departments });
});
 
// GET /api/categories  -- powers the category cards/dropdowns on both frontends
const listCategories = asyncHandler(async (req, res) => {
  const categories = await categoryRepository.listByTenant(req.user.tenantId);
  res.json({
    categories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      department: c.department_name,
      departmentId: c.department_id,
      priority: c.priority,
    })),
  });
});

// GET /api/sla-configs
const listSlaConfigs = asyncHandler(async (req, res) => {
  const configs = await slaConfigRepository.listByTenant(req.user.tenantId);
  res.json({ slaConfigs: configs });
});

module.exports = { listDepartments, listCategories, listSlaConfigs };
