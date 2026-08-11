const express = require("express");
const authRoutes = require("./authRoutes");
const ticketRoutes = require("./ticketRoutes");
const lookupRoutes = require("./lookupRoutes");
const notificationRoutes = require("./notificationRoutes");
const userRoutes = require("./userRoutes");
const adminRoutes = require("./adminRoutes");

const router = express.Router();

router.get("/health", (req, res) => res.json({ status: "ok", time: new Date().toISOString() }));

router.use("/auth", authRoutes); 
router.use("/tickets", ticketRoutes);
router.use("/notifications", notificationRoutes);
router.use("/users", userRoutes);
router.use("/admin", adminRoutes);
router.use("/", lookupRoutes); // -> /api/departments, /api/categories, /api/sla-configs

module.exports = router;
