const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const {
  getAllResources,
  createResource,
  allocateResource,
  updateResource,
  deleteResource,
  requestResource,
  approveResourceRequest,
} = require("../controllers/resourceController");
const { logAction } = require("../controllers/logController");
// Admin: Approve resource request
router.put(
  "/approve/:id",
  verifyToken,
  allowRoles("Admin"),
  approveResourceRequest
);

// Admin فقط

// Resource request by manager/employee
router.post(
  "/request",
  verifyToken,
  allowRoles("Manager", "Employee"),
  requestResource
);

// Admin resource management
router.get("/", verifyToken, allowRoles("Admin"), logAction, getAllResources);
router.post("/", verifyToken, allowRoles("Admin"), logAction, createResource);
router.put(
  "/allocate",
  verifyToken,
  allowRoles("Admin"),
  logAction,
  allocateResource
);
router.put(
  "/:id",
  verifyToken,
  allowRoles("Admin", "Manager"),
  logAction,
  updateResource
);
router.delete(
  "/:id",
  verifyToken,
  allowRoles("Admin", "Manager"),
  logAction,
  deleteResource
);

module.exports = router;
