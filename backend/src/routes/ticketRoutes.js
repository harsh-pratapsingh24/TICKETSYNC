const express = require("express");
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const ticketController = require("../controllers/ticketController");
const attachmentController = require("../controllers/attachmentController");
const { authenticate } = require("../middleware/auth");
const requireRole = require("../middleware/requireRole");
const env = require("../config/env");

const router = express.Router();
router.use(authenticate); 

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(process.cwd(), env.UPLOAD_DIR)),
  filename: (req, file, cb) => {
    const unique = crypto.randomBytes(8).toString("hex");
    cb(null, `${Date.now()}-${unique}${path.extname(file.originalname)}`);
  },
});
const uploadMiddleware = multer({
  storage,
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024 },
});

router.get("/", ticketController.list);
router.post("/", requireRole("USER"), ticketController.create);
router.get("/:id", ticketController.detail);
router.patch("/:id/status", requireRole("STAFF", "ADMIN"), ticketController.changeStatus);
router.patch("/:id/assign", requireRole("ADMIN"), ticketController.assign);
router.post("/:id/comments", ticketController.addComment);
router.post("/:id/feedback", requireRole("USER"), ticketController.addFeedback);
router.post("/:id/attachments", uploadMiddleware.single("file"), attachmentController.upload);

module.exports = router;
