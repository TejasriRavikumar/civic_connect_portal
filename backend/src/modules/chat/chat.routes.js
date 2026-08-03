const express = require("express");
const router = express.Router();
const authenticate = require("../../middlewares/auth.middleware");
const chatController = require("./chat.controller");

router.get("/:complaintId/history", authenticate, chatController.history);
// Live messaging happens over sockets — see src/sockets/chat.socket.js

module.exports = router;