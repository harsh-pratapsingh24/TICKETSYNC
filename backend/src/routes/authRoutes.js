const express = require("express");
const authController = require("../controllers/authController");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.post("/login", authController.login);
router.post("/admin-login", authController.adminLogin);
router.post("/register-institution", authController.registerInstitution);
router.post("/register", authController.registerUser);
router.get("/me", authenticate, authController.me);

module.exports = router; 
