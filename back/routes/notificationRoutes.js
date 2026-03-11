const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const Notification = require("../models/Notification");
const User = require("../models/User");
const {
  getMyNotifications,
  deleteNotification,
} = require("../controllers/notificationController");
const nodemailer = require("nodemailer");

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // your email
    pass: process.env.EMAIL_PASS, // your email password or app password
  },
});

// Get all notifications for logged-in user
router.get("/", verifyToken, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark a notification as read
router.put("/:id/read", verifyToken, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { read: true },
      { new: true }
    );
    if (!notification)
      return res.status(404).json({ message: "Notification not found" });
    res.json(notification);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a new notification and send email
router.post("/", verifyToken, async (req, res) => {
  try {
    const { title, body, audience, userId, department } = req.body;

    let users = [];

    if (audience === "All") {
      users = await User.find({});
    } else if (audience === "Department" && department) {
      users = await User.find({ department });
    } else if (audience === "Specific" && userId) {
      users = await User.find({ _id: userId });
    } else if (audience === "Employees") {
      users = await User.find({ role: "Employee" });
    }

    // Create notifications in DB for each user
    const notifications = [];
    for (const user of users) {
      const notif = new Notification({
        user: user._id,
        title,
        message: body,
      });
      await notif.save();
      notifications.push(notif);
      console.log(`Notification saved for user ${user.email}`);

      // Send email
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      // Example usage inside your POST route
      await transporter.sendMail({
        from: `"company_mangment" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: title,
        text: body,
        html: `<p>${body}</p>`, // optional: HTML version
      });
    }
    console.log("📥 Received notification request:", req.body);
    console.log(
      "👉 Matched users:",
      users.map((u) => u.email)
    );

    res.status(201).json({ message: "Notifications sent", notifications });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error sending notification" });
  }
});
router.get("/my-notifications", verifyToken, getMyNotifications);

// Delete a notification by id
router.delete("/:id", verifyToken, deleteNotification);

module.exports = router;
