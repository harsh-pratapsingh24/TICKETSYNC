const notificationRepository = require("../repositories/notificationRepository");

async function notify({ tenantId, userId, ticketId = null, type, title, message }) {
  return notificationRepository.create({ tenantId, userId, ticketId, type, title, message });
}

async function listForUser(userId, opts) {
  return notificationRepository.listByUser(userId, opts);
}

async function markRead(id, userId) {
  return notificationRepository.markRead(id, userId);
}
 
async function markAllRead(userId) {
  return notificationRepository.markAllRead(userId);
}

module.exports = { notify, listForUser, markRead, markAllRead };
