const asyncHandler = require("../utils/asyncHandler");
const dashboardService = require("../services/dashboardService");

const stats = asyncHandler(async (req, res) => {
  res.json(await dashboardService.getStats(req.user.tenantId));
});
 
const slaAnalytics = asyncHandler(async (req, res) => {
  res.json({ rows: await dashboardService.getSlaAnalytics(req.user.tenantId) });
});

const departmentPerformance = asyncHandler(async (req, res) => {
  res.json({ rows: await dashboardService.getDepartmentPerformance(req.user.tenantId) });
});

const resourceAllocation = asyncHandler(async (req, res) => {
  res.json({ rows: await dashboardService.getResourceAllocation(req.user.tenantId) });
});

module.exports = { stats, slaAnalytics, departmentPerformance, resourceAllocation };
