const mongoose = require("mongoose");

const meetingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // كل الحاضرين
    scheduledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // Manager/Admin
    date: { type: Date, required: true },
    team: { type: String }, // الفريق المرتبط بالاجتماع
  },
  { timestamps: true }
);

module.exports = mongoose.model("Meeting", meetingSchema);
