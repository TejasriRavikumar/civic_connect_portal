const express = require("express");
const router = express.Router();
const departmentController = require("./department.controller");

// Public — needed on the registration screen before a user has a token
router.get("/", departmentController.list);

module.exports = router;