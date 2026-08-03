const prisma = require("../../config/db");

async function getMessages(complaintId) {
  return prisma.chatMessage.findMany({
    where: { complaintId },
    orderBy: { createdAt: "asc" },
    include: { sender: { select: { name: true, role: true } } },
  });
}

async function saveMessage(complaintId, senderId, message, isAiDraft = false) {
  return prisma.chatMessage.create({
    data: { complaintId, senderId, message, isAiDraft },
  });
}

module.exports = { getMessages, saveMessage };