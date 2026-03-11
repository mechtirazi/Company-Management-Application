const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["Admin", "Manager", "Employee"],
    required: true,
  },
  team: { type: String },
  department: { type: String }, // Link to Department name
});

module.exports = mongoose.model("User", userSchema);
