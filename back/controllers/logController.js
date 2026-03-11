const Log = require("../models/Log");

// Middleware to log actions
exports.logAction = async (req, res, next) => {
  try {
    // Only log if user exists
    if (req.user) {
      await Log.create({
        user: req.user._id,
        action: req.method + " " + req.originalUrl,
        entity: req.entityType || null,
        entityId: req.entityId || null,
        details: req.body || {},
      });
    }
  } catch (err) {
    // Logging errors should not block main flow
  }
  next();
};

// Admin: Get all logs
exports.getLogs = async (req, res) => {
  try {
    const logs = await Log.find()
      .populate("user", "name email role")
      .sort({ timestamp: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: "Error fetching logs" });
  }
};

// Admin: Get logs by user
exports.getLogsByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const logs = await Log.find({ user: userId })
      .populate("user", "name email role")
      .sort({ timestamp: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: "Error fetching user logs" });
  }
};
