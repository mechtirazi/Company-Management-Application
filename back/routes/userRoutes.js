const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const { logAction } = require("../controllers/logController");
const {
  getUsers,
  getMyDepartmentColleagues,
  getMe,
  changePassword, // Import the new controller method
  getManagers,
} = require("../controllers/userController");
router.get("/me", verifyToken, logAction, getMe);

// List all managers
router.get(
  "/managers",
  verifyToken,
  allowRoles("Admin", "Manager"),
  logAction,
  getManagers
);

router.get("/", verifyToken, logAction, getUsers);
router.get("/my-department", verifyToken, logAction, getMyDepartmentColleagues);

// PUT /api/users/change-password - Change password for the authenticated user
router.put("/change-password", verifyToken, logAction, changePassword);

module.exports = router;
