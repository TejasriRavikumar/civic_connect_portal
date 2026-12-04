const express = require("express");
const router = express.Router();
const authenticate = require("../../middlewares/auth.middleware");
const aiController = require("./ai.controller");

router.post("/classify", authenticate, aiController.classify);
router.get("/summarize/:complaintId", authenticate, aiController.summarize);
router.post("/intake", authenticate, aiController.intake);

module.exports = router;