const adminService = require("./admin.service");

async function disputes(req, res, next) {
  try {
    const complaints = await adminService.getDisputedComplaints();
    res.json(complaints);
  } catch (err) {
    next(err);
  }
}

async function stuck(req, res, next) {
  try {
    const complaints = await adminService.getStuckComplaints();
    res.json(complaints);
  } catch (err) {
    next(err);
  }
}

async function decideDispute(req, res, next) {
  try {
    const { decision, notes } = req.body;
    const updated = await adminService.resolveDispute(req.params.id, req.user.id, decision, notes);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

async function reassign(req, res, next) {
  try {
    const { departmentId, notes } = req.body;
    const updated = await adminService.reassignComplaint(req.params.id, req.user.id, departmentId, notes);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

module.exports = { disputes, stuck, decideDispute, reassign };