const Notification = require("../models/Notification");
// Admin: Approve resource request
exports.approveResourceRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const resource = await Resource.findById(id);
    if (!resource || resource.status !== "Pending") {
      return res
        .status(404)
        .json({ message: "Pending resource request not found" });
    }
    resource.status = "Available";
    await resource.save();
    // Create notification for requester
    if (resource.allocatedTo) {
      await Notification.create({
        user: resource.allocatedTo,
        message: `Your resource request for ${resource.name} has been approved.`,
      });
    }
    res.json({ message: "Resource request approved", resource });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Resource request workflow: Request resource
exports.requestResource = async (req, res) => {
  try {
    const { name, description, quantity } = req.body;
    const team = req.user.team;
    const resource = new Resource({
      name,
      description,
      quantity,
      status: "Pending",
      allocatedTo: null,
      team,
    });
    await resource.save();
    res.status(201).json({ message: "Resource request submitted", resource });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// تحديث مورد
exports.updateResource = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, quantity, status, allocatedTo } = req.body;
    const resource = await Resource.findById(id);
    if (!resource)
      return res.status(404).json({ message: "Resource not found" });
    const { role, team: managerTeam } = req.user;
    if (role === "Admin") {
      if (name) resource.name = name;
      if (description) resource.description = description;
      if (quantity) resource.quantity = quantity;
      if (status) resource.status = status;
      if (allocatedTo) resource.allocatedTo = allocatedTo;
    } else if (role === "Manager") {
      if (resource.team !== managerTeam)
        return res
          .status(403)
          .json({ message: "Not authorized for this team" });
      if (name) resource.name = name;
      if (description) resource.description = description;
      if (quantity) resource.quantity = quantity;
      if (status) resource.status = status;
      if (allocatedTo) resource.allocatedTo = allocatedTo;
    } else {
      return res.status(403).json({ message: "Not authorized" });
    }
    await resource.save();
    res.json({ message: "Resource updated", resource });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// حذف مورد
exports.deleteResource = async (req, res) => {
  try {
    const { id } = req.params;
    const resource = await Resource.findById(id);
    if (!resource)
      return res.status(404).json({ message: "Resource not found" });
    const { role, team: managerTeam } = req.user;
    if (
      role === "Admin" ||
      (role === "Manager" && resource.team === managerTeam)
    ) {
      await Resource.findByIdAndDelete(id);
      return res.json({ message: "Resource deleted" });
    } else {
      return res.status(403).json({ message: "Not authorized" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
const Resource = require("../models/Resource");
const User = require("../models/User");

// رؤية كل الموارد
exports.getAllResources = async (req, res) => {
  try {
    const resources = await Resource.find().populate(
      "allocatedTo",
      "name email role"
    );
    res.json(resources);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// إنشاء مورد جديد
exports.createResource = async (req, res) => {
  try {
    const { name, description, quantity, team } = req.body;
    const resource = new Resource({ name, description, quantity, team });
    await resource.save();
    res.status(201).json({ message: "Resource created", resource });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// الموافقة على تخصيص مورد
exports.allocateResource = async (req, res) => {
  try {
    const { resourceId, userId } = req.body;
    const resource = await Resource.findById(resourceId);
    if (!resource)
      return res.status(404).json({ message: "Resource not found" });

    resource.allocatedTo = userId;
    resource.status = "Allocated";
    await resource.save();

    res.json({ message: "Resource allocated", resource });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
