const express = require("express");
const lookupController = require("../controllers/lookupController");
const { authenticate } = require("../middleware/auth");

const router = express.Router();
router.use(authenticate);

router.get("/departments", lookupController.listDepartments);
router.get("/categories", lookupController.listCategories);
router.get("/sla-configs", lookupController.listSlaConfigs);

module.exports = router;
 