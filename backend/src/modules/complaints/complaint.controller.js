const complaintService = require("./complaint.service");

async function create(req, res, next) {
  try {
    const complaint = await complaintService.createComplaint(req.user.id, req.body);
    res.status(201).json(complaint);
  } catch (err) {
    next(err);
  }
}

async function myComplaints(req, res, next) {
  try {
    const complaints = await complaintService.getComplaintsForCitizen(req.user.id);
    res.json(complaints);
  } catch (err) {
    next(err);
  }
}

async function departmentComplaints(req, res, next) {
  try {
    const complaints = await complaintService.getComplaintsForAuthority(req.user.departmentId);
    res.json(complaints);
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const complaint = await complaintService.getComplaintById(req.params.id, req.user);
    if (!complaint) return res.status(404).json({ message: "Not found" });
    res.json(complaint);
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const updated = await complaintService.updateStatus(req.params.id, req.body.status, req.user);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

async function resolve(req, res, next) {
  try {
    const updated = await complaintService.submitResolutionProof(req.params.id, req.user, req.body);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

async function confirm(req, res, next) {
  try {
    const updated = await complaintService.confirmResolution(req.params.id, req.user.id, req.body);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

async function dispute(req, res, next) {
  try {
    const updated = await complaintService.disputeResolution(req.params.id, req.user.id, req.body.reason);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

module.exports = { create, myComplaints, departmentComplaints, getOne, updateStatus, resolve, confirm, dispute };