const express = require("express");
const router = express.Router();
const {
  getDepartments,
  getDepartmentById,
  getManagersByDepartment,
  createDepartment,
  getEligibleManagers,
  updateDepartment,
  deleteDepartment,
} = require("../controllers/departmentController");
const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// Delete a department by ID
router.delete("/:id", verifyToken, allowRoles("Admin"), deleteDepartment);
// Update a department by ID
router.put("/:id", verifyToken, allowRoles("Admin"), updateDepartment);
// List eligible managers (not assigned to any department)
router.get(
  "/eligible-managers",
  verifyToken,
  allowRoles("Admin", "Manager"),
  getEligibleManagers
);
// Create a new department
router.post("/", verifyToken, allowRoles("Admin"), createDepartment);

// List all departments
router.get(
  "/",
  verifyToken,
  allowRoles("Admin", "Manager", "Employee"),
  getDepartments
);

// Get a single department by ID
router.get(
  "/:id",
  verifyToken,
  allowRoles("Admin", "Manager", "Employee"),
  getDepartmentById
);

// List all managers in a specific department
router.get(
  "/:department/managers",
  verifyToken,
  allowRoles("Admin", "Manager"),
  getManagersByDepartment
);

module.exports = router;
