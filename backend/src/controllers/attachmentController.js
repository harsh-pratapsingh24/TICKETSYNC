const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ticketService = require("../services/ticketService");

// POST /api/tickets/:id/attachments  (multipart/form-data, field name: "file")
const upload = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest("No file uploaded (expected form field 'file')");
  const result = await ticketService.addAttachment(req.params.id, req.user, {
    fileName: req.file.originalname,
    fileUrl: `/uploads/${req.file.filename}`,
    fileType: req.file.mimetype,
    fileSize: req.file.size,
  }); 
  res.status(201).json(result);
});

module.exports = { upload };
