const express = require("express");
const router = express.Router();
const authenticate = require("../../middlewares/auth.middleware");
const authorize = require("../../middlewares/role.middleware");
const complaintController = require("./complaint.controller");

router.post("/", authenticate, authorize("CITIZEN"), complaintController.create);
router.get("/mine", authenticate, authorize("CITIZEN"), complaintController.myComplaints);
router.get("/department", authenticate, authorize("AUTHORITY"), complaintController.departmentComplaints);
router.get("/:id", authenticate, complaintController.getOne);
router.patch("/:id/status", authenticate, authorize("AUTHORITY"), complaintController.updateStatus);
router.patch("/:id/resolve", authenticate, authorize("AUTHORITY"), complaintController.resolve);
router.patch("/:id/confirm", authenticate, authorize("CITIZEN"), complaintController.confirm);
router.patch("/:id/dispute", authenticate, authorize("CITIZEN"), complaintController.dispute);

module.exports = router;