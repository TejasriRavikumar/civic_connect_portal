const prisma = require("../../config/db");
const creditService = require("../credits/credit.service");

async function getDisputedComplaints() {
  return prisma.complaint.findMany({
    where: { status: "ESCALATED" },
    include: {
      citizen: { select: { name: true, email: true } },
      department: { select: { name: true } },
      authority: { select: { name: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
}

// Complaints stuck too long with no authority action — candidates for reassignment
async function getStuckComplaints() {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 2); // no movement in 2+ days

  return prisma.complaint.findMany({
    where: {
      status: "SUBMITTED",
      createdAt: { lte: cutoff },
    },
    include: {
      citizen: { select: { name: true, email: true } },
      department: { select: { name: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

async function resolveDispute(complaintId, adminId, decision, notes) {
  const complaint = await prisma.complaint.findUnique({ where: { id: complaintId } });
  if (!complaint) {
    const err = new Error("Complaint not found");
    err.statusCode = 404;
    throw err;
  }
  if (complaint.status !== "ESCALATED") {
    const err = new Error("This complaint isn't under dispute");
    err.statusCode = 409;
    throw err;
  }

  let updated;

  if (decision === "APPROVED") {
    // Admin sides with the authority's proof — resolve and award credit
    updated = await prisma.complaint.update({
      where: { id: complaintId },
      data: { status: "RESOLVED", citizenConfirmedAt: new Date() },
    });
    const resolvedOnTime = updated.resolvedAt && updated.resolvedAt <= updated.slaDeadline;
    if (resolvedOnTime && updated.authorityId) {
      await creditService.awardCredit(updated.id, updated.authorityId);
    }
  } else if (decision === "REJECTED") {
    // Admin sides with the citizen — send back to the authority, clear the proof
    updated = await prisma.complaint.update({
      where: { id: complaintId },
      data: {
        status: "IN_PROGRESS",
        resolutionProofImage: null,
        resolutionReport: null,
        resolvedAt: null,
      },
    });
  } else {
    const err = new Error("Decision must be APPROVED or REJECTED");
    err.statusCode = 400;
    throw err;
  }

  await prisma.adminActionLog.create({
    data: {
      adminId,
      complaintId,
      action: decision === "APPROVED" ? "DISPUTE_APPROVED" : "DISPUTE_REJECTED",
      notes,
    },
  });

  return updated;
}

async function reassignComplaint(complaintId, adminId, newDepartmentId, notes) {
  const complaint = await prisma.complaint.findUnique({ where: { id: complaintId } });
  if (!complaint) {
    const err = new Error("Complaint not found");
    err.statusCode = 404;
    throw err;
  }

  const updated = await prisma.complaint.update({
    where: { id: complaintId },
    data: { departmentId: newDepartmentId, authorityId: null },
  });

  await prisma.adminActionLog.create({
    data: { adminId, complaintId, action: "REASSIGNED", notes },
  });

  return updated;
}

async function getActionLog(complaintId) {
  return prisma.adminActionLog.findMany({
    where: { complaintId },
    include: { admin: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
}

module.exports = { getDisputedComplaints, getStuckComplaints, resolveDispute, reassignComplaint, getActionLog };