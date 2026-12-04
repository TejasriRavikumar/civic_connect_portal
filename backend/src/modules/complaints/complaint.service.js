const prisma = require("../../config/db");
const { calculateSlaDeadline, calculateConfirmationDeadline } = require("../../utils/slaChecker");
const aiService = require("../ai/ai.service");
const creditService = require("../credits/credit.service");
const { reverseGeocode } = require("../../utils/geocode");

const VALID_STATUSES = ["SUBMITTED", "IN_PROGRESS", "RESOLVED", "CLOSED", "ESCALATED"];

async function createComplaint(citizenId, data) {
  const { title, description, category, departmentId, location, latitude, longitude } = data;

  const urgency = await aiService.classifyUrgency(`${title}. ${description}`);
  const { locality, district } = await reverseGeocode(latitude, longitude);

  return prisma.complaint.create({
    data: {
      title,
      description,
      category,
      departmentId,
      location,
      latitude,
      longitude,
      locality,
      district,
      urgency,
      slaDeadline: calculateSlaDeadline(urgency),
      citizenId,
    },
  });
}

async function getComplaintsForCitizen(citizenId) {
  await autoConfirmExpired(citizenId);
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

async function getComplaintById(id, requestingUser) {
  await autoConfirmExpired(requestingUser.id);

  const complaint = await prisma.complaint.findUnique({
    where: { id },
    include: { chatMessages: true, feedback: true },
  });
  if (!complaint) return null;

  const isOwner = complaint.citizenId === requestingUser.id;
  const isAssignedAuthority =
    requestingUser.role === "AUTHORITY" && requestingUser.departmentId === complaint.departmentId;
  const isAdmin = requestingUser.role === "ADMIN";

  if (!isOwner && !isAssignedAuthority && !isAdmin) {
    const err = new Error("Not authorized to view this complaint");
    err.statusCode = 403;
    throw err;
  }

  return complaint;
}

// Authority moves SUBMITTED -> IN_PROGRESS only (simple status bump, no proof needed yet)
async function updateStatus(id, status, authorityUser) {
  if (!["IN_PROGRESS"].includes(status)) {
    const err = new Error("Use the resolve endpoint to mark a complaint resolved");
    err.statusCode = 400;
    throw err;
  }

  const complaint = await prisma.complaint.findUnique({ where: { id } });
  if (!complaint) {
    const err = new Error("Complaint not found");
    err.statusCode = 404;
    throw err;
  }
  if (complaint.departmentId !== authorityUser.departmentId) {
    const err = new Error("Not authorized to update this complaint");
    err.statusCode = 403;
    throw err;
  }

  return prisma.complaint.update({
    where: { id },
    data: { status, authorityId: authorityUser.id },
  });
}

// Authority submits proof + report — this does NOT award credit or fully resolve yet
async function submitResolutionProof(id, authorityUser, { resolutionProofImage, resolutionReport }) {
  if (!resolutionProofImage || !resolutionReport) {
    const err = new Error("Both a proof image and a report are required to mark resolution");
    err.statusCode = 400;
    throw err;
  }

  const complaint = await prisma.complaint.findUnique({ where: { id } });
  if (!complaint) {
    const err = new Error("Complaint not found");
    err.statusCode = 404;
    throw err;
  }
  if (complaint.departmentId !== authorityUser.departmentId) {
    const err = new Error("Not authorized to update this complaint");
    err.statusCode = 403;
    throw err;
  }

  return prisma.complaint.update({
    where: { id },
    data: {
      status: "PENDING_VERIFICATION",
      authorityId: authorityUser.id,
      resolutionProofImage,
      resolutionReport,
      resolvedAt: new Date(), // tentative — used for SLA-compliance check on confirm
    },
  });
}

// Citizen confirms — this is what actually awards credit
async function confirmResolution(id, citizenId, { rating, review }) {
  const complaint = await prisma.complaint.findUnique({ where: { id } });
  if (!complaint) {
    const err = new Error("Complaint not found");
    err.statusCode = 404;
    throw err;
  }
  if (complaint.citizenId !== citizenId) {
    const err = new Error("Not authorized");
    err.statusCode = 403;
    throw err;
  }
  if (complaint.status !== "PENDING_VERIFICATION") {
    const err = new Error("This complaint isn't awaiting confirmation");
    err.statusCode = 409;
    throw err;
  }

  const updated = await prisma.complaint.update({
    where: { id },
    data: { status: "RESOLVED", citizenConfirmedAt: new Date() },
  });

  if (rating) {
    await prisma.feedback.create({
      data: { complaintId: id, citizenId, rating, review },
    });
  }

  const resolvedOnTime = updated.resolvedAt <= updated.slaDeadline;
  if (resolvedOnTime && updated.authorityId) {
    await creditService.awardCredit(updated.id, updated.authorityId);
  }

  return updated;
}

// Citizen disputes — escalates to admin, no credit awarded yet
async function disputeResolution(id, citizenId, disputeReason) {
  const complaint = await prisma.complaint.findUnique({ where: { id } });
  if (!complaint) {
    const err = new Error("Complaint not found");
    err.statusCode = 404;
    throw err;
  }
  if (complaint.citizenId !== citizenId) {
    const err = new Error("Not authorized");
    err.statusCode = 403;
    throw err;
  }
  if (complaint.status !== "PENDING_VERIFICATION") {
    const err = new Error("This complaint isn't awaiting confirmation");
    err.statusCode = 409;
    throw err;
  }

  return prisma.complaint.update({
    where: { id },
    data: { status: "ESCALATED", disputeReason },
  });
}

// Auto-confirm anything past its 48hr window that the citizen never responded to.
// Runs opportunistically whenever this citizen fetches their complaints — no cron needed.
async function autoConfirmExpired(citizenId) {
  const cutoff = new Date();
  cutoff.setHours(cutoff.getHours() - 48);

  const stale = await prisma.complaint.findMany({
    where: { citizenId, status: "PENDING_VERIFICATION", resolvedAt: { lte: cutoff } },
  });

  for (const complaint of stale) {
    await prisma.complaint.update({
      where: { id: complaint.id },
      data: { status: "RESOLVED", citizenConfirmedAt: new Date() },
    });

    const resolvedOnTime = complaint.resolvedAt <= complaint.slaDeadline;
    if (resolvedOnTime && complaint.authorityId) {
      await creditService.awardCredit(complaint.id, complaint.authorityId);
    }
  }
}

module.exports = {
  createComplaint,
  getComplaintsForCitizen,
  getComplaintsForAuthority,
  getComplaintById,
  updateStatus,
  submitResolutionProof,
  confirmResolution,
  disputeResolution,
};