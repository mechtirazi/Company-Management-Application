const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const { logAction } = require("../controllers/logController");
const {
  getTasks,
  createTask,
  updateTaskStatus,
  updateTask,
  deleteTask,
  getManagerTasks,
} = require("../controllers/taskController");

router.get("/", verifyToken, logAction, getTasks);
router.get("/manager-tasks", verifyToken, logAction, getManagerTasks);
router.post("/", verifyToken, logAction, createTask);
router.put("/:id/status", verifyToken, logAction, updateTaskStatus);
router.put("/:id", verifyToken, logAction, updateTask);
router.delete("/:id", verifyToken, logAction, deleteTask);

module.exports = router;
