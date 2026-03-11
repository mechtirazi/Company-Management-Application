const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    quantity: { type: Number, default: 1 },
    allocatedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // لمن تم تخصيصه
    status: {
      type: String,
      enum: ["Available", "Pending", "Allocated"],
      default: "Available",
    },
    team: { type: String }, // الفريق المرتبط بالمورد
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resource", resourceSchema);
