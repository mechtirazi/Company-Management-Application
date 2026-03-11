// Get users by department
exports.getUsersByDepartment = async (req, res) => {
  try {
    const { department } = req.params;
    const users = await User.find({ department });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Error fetching users by department" });
  }
};
// Manager: Get users in their team
exports.getTeamUsers = async (req, res) => {
  try {
    const { team } = req.user;
    const users = await User.find({ team });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Error fetching team users" });
  }
};
const User = require("../models/User");
const bcrypt = require("bcryptjs");
// Get users by team
exports.getUsersByTeam = async (req, res) => {
  try {
    const { team } = req.params;
    const users = await User.find({ team });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Error fetching users by team" });
  }
};

// Get all users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Error fetching users" });
  }
};

// Create a new user (hash password)
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, team, department } = req.body;
    const { role: userRole, team: managerTeam } = req.user;
    if (userRole === "Manager" && team !== managerTeam) {
      return res
        .status(403)
        .json({ message: "Managers can only create users in their own team" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role,
      team,
      department,
    });
    await newUser.save();
    res.status(201).json({ message: "User created", user: newUser });
  } catch (err) {
    res.status(500).json({ message: "Error creating user" });
  }
};

// Update a user (hash password if provided)
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, role, team, department } = req.body;
    const foundUser = await User.findById(id);
    if (!foundUser) return res.status(404).json({ message: "User not found" });
    const { role: userRole, team: managerTeam } = req.user;
    if (userRole === "Manager" && foundUser.team !== managerTeam) {
      return res
        .status(403)
        .json({ message: "Managers can only update users in their own team" });
    }
    // Only update provided fields
    if (name) foundUser.name = name;
    if (email) foundUser.email = email;
    if (password) foundUser.password = await bcrypt.hash(password, 10);
    if (role) foundUser.role = role;
    if (department) foundUser.department = department;
    if (team) {
      if (userRole === "Manager" && team !== managerTeam) {
        return res.status(403).json({
          message: "Managers can only assign users to their own team",
        });
      }
      foundUser.team = team;
    }
    await foundUser.save();
    res.json({ message: "User updated", user: foundUser });
  } catch (err) {
    res.status(500).json({ message: "Error updating user" });
  }
};

// Delete a user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    const { role: userRole, team: managerTeam } = req.user;
    if (userRole === "Manager" && user.team !== managerTeam) {
      return res
        .status(403)
        .json({ message: "Managers can only delete users in their own team" });
    }
    await User.findByIdAndDelete(id);
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting user" });
  }
  router.get("/:id/settings", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("settings");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user.settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update settings
router.put("/:id/settings", async (req, res) => {
  try {
    const { theme, language, emailNotif } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          "settings.theme": theme,
          "settings.language": language,
          "settings.emailNotif": emailNotif,
        },
      },
      { new: true }
    ).select("settings");
    res.json(user.settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
};
