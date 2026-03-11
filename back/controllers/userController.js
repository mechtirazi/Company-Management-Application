const bcrypt = require("bcryptjs");
const User = require("../models/User");

// Get the logged-in user's profile
exports.getMe = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Get all employees in the same department as the logged-in user
exports.getMyDepartmentColleagues = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    if (!user || !user.department) {
      return res.status(404).json({ message: "User or department not found" });
    }
    const colleagues = await User.find({
      department: user.department,
      _id: { $ne: userId },
      role: "Employee",
    });
    res.json(colleagues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching users", error: err.message });
  }
};

// Get all users with role Manager
exports.getManagers = async (req, res) => {
  try {
    const managers = await User.find({ role: "Manager" }).select("-password");
    res.status(200).json(managers);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching managers", error: err.message });
  }
};

// Change password for the authenticated user
exports.changePassword = async (req, res) => {
  try {
    const { id } = req.user; // Authenticated user's ID
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Check if the current password matches
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Current password is incorrect" });

    // Hash the new password and update it
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
