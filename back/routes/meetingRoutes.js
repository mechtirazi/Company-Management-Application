const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const { logAction } = require("../controllers/logController");
const {
  getMeetings,
  createMeeting,
  updateMeeting,
  deleteMeeting,
} = require("../controllers/meetingController");

router.get("/", verifyToken, logAction, getMeetings);
router.post(
  "/",
  verifyToken,
  allowRoles("Admin", "Manager"),
  logAction,
  createMeeting
);
router.put(
  "/:id",
  verifyToken,
  allowRoles("Admin", "Manager"),
  logAction,
  updateMeeting
);
router.delete(
  "/:id",
  verifyToken,
  allowRoles("Admin", "Manager"),
  logAction,
  deleteMeeting
);

module.exports = router;
