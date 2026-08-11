const asyncHandler = require("../utils/asyncHandler");
const notificationService = require("../services/notificationService");

// GET /api/notifications?unread=true
const list = asyncHandler(async (req, res) => {
  const unreadOnly = req.query.unread === "true";
  const notifications = await notificationService.listForUser(req.user.id, { unreadOnly });
  res.json({ notifications });
});
 
// PATCH /api/notifications/:id/read
const markRead = asyncHandler(async (req, res) => {
  await notificationService.markRead(req.params.id, req.user.id);
  res.json({ success: true });
});

// PATCH /api/notifications/read-all
const markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllRead(req.user.id);
  res.json({ success: true });
});

module.exports = { list, markRead, markAllRead };
