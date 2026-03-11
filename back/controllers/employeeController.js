const User = require("../models/User");

// Get all employees
exports.getEmployees = async (req, res) => {
  try {
    const { role, id } = req.user;
    if (role === "Admin" || role === "Manager") {
      const employees = await User.find({ role: "Employee" }).select(
        "-password"
      );
      return res.json(employees);
    }
    // Employee: return only their own profile
    const user = await User.findById(id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get the logged-in employee's own profile
exports.getMe = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
