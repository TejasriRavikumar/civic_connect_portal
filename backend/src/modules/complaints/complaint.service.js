const prisma = require("../../config/db");
const { calculateSlaDeadline } = require("../../utils/slaChecker");
const creditService = require("../credits/credit.service");

const VALID_STATUSES = ["SUBMITTED", "IN_PROGRESS", "RESOLVED", "CLOSED", "ESCALATED"];

const aiService = require("../ai/ai.service");

async function createComplaint(citizenId, data) {
  const { title, description, category, departmentId, location, latitude, longitude } = data;

  // Real AI classification now, instead of hardcoded MEDIUM
  const urgency = await aiService.classifyUrgency(`${title}. ${description}`);

  return prisma.complaint.create({
    data: {
      title,
      description,
      category,
      departmentId,
      location,
      latitude,
      longitude,
      urgency,
      slaDeadline: calculateSlaDeadline(urgency),
      citizenId,
    },
  });
}

async function getComplaintsForCitizen(citizenId) {
  return prisma.complaint.findMany({
    where: { citizenId },
    orderBy: { createdAt: "desc" },
  });
}

async function getComplaintsForAuthority(departmentId) {
  return prisma.complaint.findMany({
    where: { departmentId },
    orderBy: { createdAt: "desc" },
  });
}

// Only the citizen who filed it, or the authority assigned to its department, may view it
async function getComplaintById(id, requestingUser) {
  const complaint = await prisma.complaint.findUnique({
    where: { id },
    include: { chatMessages: true },
  });
  if (!complaint) return null;

  const isOwner = complaint.citizenId === requestingUser.id;
  const isAssignedAuthority =
    requestingUser.role === "AUTHORITY" && requestingUser.departmentId === complaint.departmentId;

  if (!isOwner && !isAssignedAuthority) {
    const err = new Error("Not authorized to view this complaint");
    err.statusCode = 403;
    throw err;
  }

  return complaint;
}

async function updateStatus(id, status, authorityUser) {
  if (!VALID_STATUSES.includes(status)) {
    const err = new Error("Invalid status value");
    err.statusCode = 400;
    throw err;
  }

  const complaint = await prisma.complaint.findUnique({ where: { id } });
  if (!complaint) {
    const err = new Error("Complaint not found");
    err.statusCode = 404;
    throw err;
  }

  // Enforced here too, not just at the route level — a bad actor with an AUTHORITY
  // token from a different department must not be able to touch this complaint.
  if (complaint.departmentId !== authorityUser.departmentId) {
    const err = new Error("Not authorized to update this complaint");
    err.statusCode = 403;
    throw err;
  }

  const data = { status, authorityId: authorityUser.id };
  if (status === "RESOLVED") {
    data.resolvedAt = new Date();
  }

  const updated = await prisma.complaint.update({ where: { id }, data });

  if (status === "RESOLVED") {
    const resolvedOnTime = updated.resolvedAt <= updated.slaDeadline;
    if (resolvedOnTime) {
      await creditService.awardCredit(updated.id, authorityUser.id);
    }
  }

  return updated;
}

module.exports = {
  createComplaint,
  getComplaintsForCitizen,
  getComplaintsForAuthority,
  getComplaintById,
  updateStatus,
};