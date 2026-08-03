const prisma = require("../../config/db");

// Simple flat-credit model for now — tune scoring rules later
const BASE_CREDIT = 10;

async function awardCredit(complaintId, authorityId) {
  const existing = await prisma.credit.findUnique({ where: { complaintId } });
  if (existing) return existing;

  return prisma.credit.create({
    data: { complaintId, authorityId, points: BASE_CREDIT },
  });
}

async function getAuthorityCredits(authorityId) {
  const credits = await prisma.credit.findMany({ where: { authorityId } });
  const total = credits.reduce((sum, c) => sum + c.points, 0);
  return { total, history: credits };
}

async function getDepartmentLeaderboard(departmentId) {
  return prisma.credit.findMany({
    where: { authority: { departmentId } },
    include: { authority: { select: { name: true } } },
    orderBy: { points: "desc" },
  });
}

module.exports = { awardCredit, getAuthorityCredits, getDepartmentLeaderboard };