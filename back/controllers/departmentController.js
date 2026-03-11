// Delete a department by ID
exports.deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid department ID" });
    }
    const deleted = await Department.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Department not found" });
    }
    // Optionally, unset department for users assigned to this department
    await User.updateMany(
      { department: deleted.name },
      { $set: { department: null } }
    );
    res.json({ message: "Department deleted successfully" });
  } catch (err) {
    console.error("Error deleting department:", err);
    res.status(500).json({ message: "Error deleting department" });
  }
};
const Department = require("../models/Department");
const User = require("../models/User");
const mongoose = require("mongoose");

// Create a new department
exports.createDepartment = async (req, res) => {
  try {
    const { name, managerId } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({ message: "Department name is required" });
    }

    const trimmedName = name.trim();

    const existing = await Department.findOne({
      name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
    });
    if (existing) {
      return res.status(400).json({ message: "Department already exists" });
    }

    const department = new Department({ name: trimmedName });
    if (managerId) {
      department.manager = managerId;
    }

    await department.save();
    await department.populate("manager");

    res.status(201).json({ message: "Department created", department });
  } catch (err) {
    console.error("Error creating department:", err);
    res.status(500).json({ message: "Error creating department" });
  }
};

// Update a department by ID
exports.updateDepartment = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;
    const { name, managerId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid department ID" });
    }

    const department = await Department.findById(id).session(session);
    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    // Update department name if provided
    if (name && name.trim() !== "") {
      const trimmedName = name.trim();

      // Check if new name conflicts with existing departments (excluding current one)
      const existing = await Department.findOne({
        _id: { $ne: id },
        name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
      }).session(session);

      if (existing) {
        return res
          .status(400)
          .json({ message: "Department name already exists" });
      }

      department.name = trimmedName;
    }

    // Handle manager assignment
    if (managerId) {
      if (!mongoose.Types.ObjectId.isValid(managerId)) {
        return res.status(400).json({ message: "Invalid manager ID" });
      }

      // Unassign current manager from this department
      if (department.manager) {
        await User.findByIdAndUpdate(
          department.manager,
          { department: null },
          { session }
        );
      }

      // Assign new manager
      const manager = await User.findOne({
        _id: managerId,
        role: "Manager",
        $or: [
          { department: null },
          { department: "" },
          { department: { $exists: false } },
          { department: department.name }, // Allow same department reassignment
        ],
      }).session(session);

      if (!manager) {
        return res.status(400).json({
          message:
            "Manager not eligible or already assigned to another department",
        });
      }

      manager.department = department.name;
      await manager.save({ session });
      department.manager = manager._id;
    } else if (managerId === null || managerId === "") {
      // Remove manager assignment if explicitly set to null/empty
      if (department.manager) {
        await User.findByIdAndUpdate(
          department.manager,
          { department: null },
          { session }
        );
        department.manager = null;
      }
    }

    await department.save({ session });
    await session.commitTransaction();

    await department.populate("manager");
    res.json({ message: "Department updated", department });
  } catch (err) {
    await session.abortTransaction();
    console.error("Error updating department:", err);
    res.status(500).json({ message: "Error updating department" });
  } finally {
    session.endSession();
  }
};

// List eligible managers (not assigned to any department)
exports.getEligibleManagers = async (req, res) => {
  try {
    const eligibleManagers = await User.find({
      role: "Manager",
      $or: [
        { department: null },
        { department: "" },
        { department: { $exists: false } },
      ],
    }).select("-password"); // Exclude sensitive data

    res.json(eligibleManagers);
  } catch (err) {
    console.error("Error fetching eligible managers:", err);
    res.status(500).json({ message: "Error fetching eligible managers" });
  }
};

// List all departments
exports.getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().populate(
      "manager",
      "name email"
    );
    res.json(departments);
  } catch (err) {
    console.error("Error fetching departments:", err);
    res.status(500).json({ message: "Error fetching departments" });
  }
};

// Get a single department by ID
exports.getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid department ID" });
    }

    const department = await Department.findById(id).populate(
      "manager",
      "name email"
    );

    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    res.json(department);
  } catch (err) {
    console.error("Error fetching department by id:", err);
    res.status(500).json({ message: "Error fetching department" });
  }
};

// List all managers in a specific department
exports.getManagersByDepartment = async (req, res) => {
  try {
    const { department } = req.params;

    if (!department || department.trim() === "") {
      return res.status(400).json({ message: "Department name is required" });
    }

    const managers = await User.find({
      role: "Manager",
      department: department.trim(),
    }).select("-password");

    res.json(managers);
  } catch (err) {
    console.error("Error fetching managers by department:", err);
    res.status(500).json({ message: "Error fetching managers by department" });
  }
};
