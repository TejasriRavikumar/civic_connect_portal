const express = require("express");
const router = express.Router();
const authenticate = require("../../middlewares/auth.middleware");
const lostfoundController = require("./lostfound.controller");

router.post("/", authenticate, lostfoundController.create);
router.get("/", authenticate, lostfoundController.list);
router.get("/:itemId", authenticate, lostfoundController.getOne);
router.post("/:itemId/claim", authenticate, lostfoundController.claim);
router.patch("/claims/:claimId/decision", authenticate, lostfoundController.decide);
router.get("/claims/:claimId/exchange-details", authenticate, lostfoundController.exchangeDetails);

module.exports = router;