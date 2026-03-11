const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const { getLogs, getLogsByUser } = require("../controllers/logController");

// Admin: Get all logs
router.get("/", verifyToken, allowRoles("Admin"), getLogs);
// Admin: Get logs by user
router.get("/user/:userId", verifyToken, allowRoles("Admin"), getLogsByUser);

module.exports = router;
