const express = require("express");
const adminController = require("../controllers/adminController");
const { authenticate } = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");

const router = express.Router();
router.use(authenticate, requireRole("ADMIN"));

router.get("/stats", adminController.stats);
router.get("/sla-analytics", adminController.slaAnalytics);
router.get("/dept-performance", adminController.departmentPerformance);
router.get("/resource-allocation", adminController.resourceAllocation);

module.exports = router; 
