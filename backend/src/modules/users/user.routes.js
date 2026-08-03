const express = require("express");
const router = express.Router();
const authenticate = require("../../middlewares/auth.middleware");
const userController = require("./user.controller");

router.get("/me", authenticate, userController.getMe);
router.put("/me", authenticate, userController.updateMe);

module.exports = router;