const express = require("express");
const userController = require("../controllers/userController");
const { authenticate } = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");

const router = express.Router();
router.use(authenticate);

router.get("/staff", requireRole("ADMIN"), userController.listStaff);

module.exports = router; 
