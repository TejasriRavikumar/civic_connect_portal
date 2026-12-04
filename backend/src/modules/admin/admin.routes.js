const express = require("express");
const router = express.Router();
const authenticate = require("../../middlewares/auth.middleware");
const authorize = require("../../middlewares/role.middleware");
const adminController = require("./admin.controller");

router.use(authenticate, authorize("ADMIN"));

router.get("/disputes", adminController.disputes);
router.get("/stuck", adminController.stuck);
router.patch("/disputes/:id/decision", adminController.decideDispute);
router.patch("/complaints/:id/reassign", adminController.reassign);

module.exports = router;