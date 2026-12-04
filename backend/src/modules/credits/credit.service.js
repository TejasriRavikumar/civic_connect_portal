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

// One row per authority in the department, with their summed points.
// Authorities with no credits yet still show up with 0.
async function getDepartmentLeaderboard(departmentId) {
  const authorities = await prisma.user.findMany({
    where: { departmentId, role: "AUTHORITY" },
    select: {
      id: true,
      name: true,
      credits: { select: { points: true } },
    },
  });

  return authorities
    .map((a) => ({
      id: a.id,
      name: a.name,
      points: a.credits.reduce((sum, c) => sum + c.points, 0),
      resolved: a.credits.length,
    }))
    .sort((x, y) => y.points - x.points || x.name.localeCompare(y.name));
}

module.exports = { awardCredit, getAuthorityCredits, getDepartmentLeaderboard };