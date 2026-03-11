const Notification = require("../models/Notification");

// Get notifications for the authenticated user
exports.getMyNotifications = async (req, res) => {
  try {
    const { id } = req.user; // Authenticated user's ID
    const notifications = await Notification.find({ user: id }).sort({
      createdAt: -1,
    });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete a notification by id for the authenticated user
exports.deleteNotification = async (req, res) => {
  try {
    const notifId = req.params.id;
    const deleted = await Notification.findOneAndDelete({
      _id: notifId,
      user: req.user.id,
    });
    if (!deleted) {
      return res.status(404).json({ message: "Notification not found" });
    }
    return res.json({ message: "Notification deleted", notification: deleted });
  } catch (err) {
    console.error("Error deleting notification:", err);
    return res.status(500).json({ message: err.message });
  }
};
