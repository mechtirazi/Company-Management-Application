// Create a new task (Admin/Manager)
exports.createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, dueDate } = req.body;
    const { role, team, id } = req.user;
    // Only Admin or Manager can create tasks
    if (role !== "Admin" && role !== "Manager") {
      return res.status(403).json({ message: "Not authorized" });
    }
    const task = new Task({
      title,
      description,
      assignedTo,
      assignedBy: id,
      dueDate,
      team: role === "Admin" ? req.body.team : team,
    });
    await task.save();
    res.status(201).json({ message: "Task created", task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
const User = require("../models/User");
const Task = require("../models/Task");
// ...existing code...
// Admin: Create general task for a team (not assigned to a specific employee)
exports.createGeneralTask = async (req, res) => {
  try {
    const { title, description, team, dueDate } = req.body;
    // Find manager of the team
    const manager = await User.findOne({ role: "Manager", team });
    if (!manager)
      return res.status(404).json({ message: "Manager for team not found" });
    const task = new Task({
      title,
      description,
      assignedBy: req.user.id,
      dueDate,
      assignedTo: manager._id, // Assign to manager for further delegation
      team, // Link to team
    });
    await task.save();
    res.status(201).json({ message: "General task created for team", task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Manager: Assign specific task to employee in their team
exports.createTeamTask = async (req, res) => {
  try {
    const { title, description, assignedTo, dueDate } = req.body;
    // Check if assignedTo is in manager's team
    const employee = await User.findOne({
      _id: assignedTo,
      team: req.user.team,
    });
    if (!employee)
      return res.status(403).json({ message: "Employee not in your team" });
    const task = new Task({
      title,
      description,
      assignedTo,
      assignedBy: req.user.id,
      dueDate,
      team: req.user.team, // Link to manager's team
    });
    await task.save();
    res
      .status(201)
      .json({ message: "Specific task assigned to employee", task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Role-based update task
exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, assignedTo, dueDate, status } = req.body;
    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    const { role, team, _id } = req.user;
    if (role === "Admin") {
      // Admin can edit any detail
      if (title) task.title = title;
      if (description) task.description = description;
      if (assignedTo) task.assignedTo = assignedTo;
      if (dueDate) task.dueDate = dueDate;
      if (status) task.status = status;
    } else if (role === "Manager") {
      // Manager can edit tasks for their team only
      if (task.assignedBy.toString() !== _id.toString())
        return res.status(403).json({ message: "Not authorized" });
      if (title) task.title = title;
      if (description) task.description = description;
      if (assignedTo) {
        const employee = await User.findOne({ _id: assignedTo, team });
        if (!employee)
          return res.status(403).json({ message: "Employee not in your team" });
        task.assignedTo = assignedTo;
      }
      if (dueDate) task.dueDate = dueDate;
      if (status) task.status = status;
    } else if (role === "Employee") {
      // Employee can only update status of their own tasks
      if (task.assignedTo.toString() !== _id.toString())
        return res.status(403).json({ message: "Not authorized" });
      if (status) task.status = status;
    } else {
      return res.status(403).json({ message: "Not authorized" });
    }
    await task.save();
    res.json({ message: "Task updated", task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// حذف مهمة
exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findByIdAndDelete(id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// ...existing code...

// رؤية كل المهام (Admin يشوف الكل، Manager يشوف فريقه)
exports.getTasks = async (req, res) => {
  try {
    const { role, id } = req.user;

    let tasks;
    if (role === "Admin") {
      tasks = await Task.find().populate("assignedTo assignedBy", "name role");
    } else if (role === "Manager") {
      // Show tasks assigned to manager OR assigned by manager to team
      tasks = await Task.find({
        $or: [{ assignedBy: id }, { assignedTo: id }],
      }).populate("assignedTo assignedBy", "name role");
    } else {
      // Employee sees only their tasks
      tasks = await Task.find({ assignedTo: id }).populate(
        "assignedBy",
        "name role"
      );
    }

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ...existing code...

// Get tasks created by the current manager
exports.getManagerTasks = async (req, res) => {
  try {
    const { role, id } = req.user;

    // Only managers and admins can access their created tasks
    if (role !== "Manager" && role !== "Admin") {
      return res
        .status(403)
        .json({
          message:
            "Not authorized. Only managers and admins can view their tasks.",
        });
    }

    // Get all tasks created by this manager/admin
    const tasks = await Task.find({ assignedBy: id })
      .populate("assignedTo", "name email role team")
      .populate("assignedBy", "name email role")
      .sort({ createdAt: -1 });

    res.json({
      message: `Tasks created by ${role}`,
      count: tasks.length,
      tasks,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// تحديث حالة المهمة
exports.updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    task.status = status;
    await task.save();
    res.json({ message: "Task updated", task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
