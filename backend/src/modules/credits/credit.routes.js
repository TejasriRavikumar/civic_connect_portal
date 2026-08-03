const express = require("express");
const router = express.Router();
const authenticate = require("../../middlewares/auth.middleware");
const authorize = require("../../middlewares/role.middleware");
const creditController = require("./credit.controller");

router.get("/mine", authenticate, authorize("AUTHORITY"), creditController.myCredits);
router.get("/leaderboard", authenticate, authorize("AUTHORITY"), creditController.leaderboard);

module.exports = router;