const prisma = require("../../config/db");

async function getProfile(userId) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, name: true, email: true, role: true,
      preferredLang: true, phone: true, departmentId: true,
    },
  });
}

async function updateProfile(userId, data) {
  const { name, phone, preferredLang } = data;
  return prisma.user.update({
    where: { id: userId },
    data: { name, phone, preferredLang },
  });
}

module.exports = { getProfile, updateProfile };