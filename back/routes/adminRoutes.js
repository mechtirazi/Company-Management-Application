const express = require("express");
const router = express.Router();

// Middlewares
const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const { logAction } = require("../controllers/logController");

// Controllers
const {
  getUsers,
  createUser,
  deleteUser,
  updateUser,
  getUsersByTeam,
  getUsersByDepartment,
} = require("../controllers/adminController");

// View users by department
router.get(
  "/users/department/:department",
  verifyToken,
  allowRoles("Admin"),
  getUsersByDepartment
);

// View users by team
router.get(
  "/users/team/:team",
  verifyToken,
  allowRoles("Admin"),
  getUsersByTeam
);

// كل route محمي بالـtoken وAdmin فقط
router.get(
  "/users",
  verifyToken,
  allowRoles("Admin", "Manager"),
  logAction,
  getUsers
);

router.post(
  "/users",
  verifyToken,
  allowRoles("Admin", "Manager"),
  logAction,
  createUser
);

router.put(
  "/users/:id",
  verifyToken,
  allowRoles("Admin", "Manager"),
  logAction,
  updateUser
);

router.delete(
  "/users/:id",
  verifyToken,
  allowRoles("Admin", "Manager"),
  logAction,
  deleteUser
);

module.exports = router;
