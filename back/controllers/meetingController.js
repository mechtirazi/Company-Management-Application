const User = require("../models/User");
const Meeting = require("../models/Meeting");
// Role-based create meeting
exports.createMeeting = async (req, res) => {
  try {
    const { title, description, participants, date, team } = req.body;
    const { role, team: managerTeam, _id } = req.user;
    if (role === "Admin") {
      // Admin can schedule any meeting
      const meeting = new Meeting({
        title,
        description,
        participants,
        scheduledBy: _id,
        date,
        team,
      });
      await meeting.save();
      return res.status(201).json({ message: "Meeting scheduled", meeting });
    } else if (role === "Manager") {
      // Manager can only schedule meetings for their team
      if (team && team !== managerTeam)
        return res
          .status(403)
          .json({ message: "Not authorized for this team" });
      // Ensure all participants are in manager's team
      const users = await User.find({
        _id: { $in: participants },
        team: managerTeam,
      });
      if (users.length !== participants.length)
        return res
          .status(403)
          .json({ message: "Some participants are not in your team" });
      const meeting = new Meeting({
        title,
        description,
        participants,
        scheduledBy: _id,
        date,
        team: managerTeam,
      });
      await meeting.save();
      return res
        .status(201)
        .json({ message: "Team meeting scheduled", meeting });
    } else {
      return res.status(403).json({ message: "Not authorized" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Role-based update meeting
exports.updateMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, participants, date } = req.body;
    const meeting = await Meeting.findById(id);
    if (!meeting) return res.status(404).json({ message: "Meeting not found" });
    const { role, team: managerTeam, _id } = req.user;
    if (role === "Admin") {
      // Admin can edit any meeting
      if (title) meeting.title = title;
      if (description) meeting.description = description;
      if (participants) meeting.participants = participants;
      if (date) meeting.date = date;
    } else if (role === "Manager") {
      // Manager can only edit meetings they scheduled for their team
      if (meeting.scheduledBy.toString() !== _id.toString())
        return res.status(403).json({ message: "Not authorized" });
      if (title) meeting.title = title;
      if (description) meeting.description = description;
      if (participants) {
        const users = await User.find({
          _id: { $in: participants },
          team: managerTeam,
        });
        if (users.length !== participants.length)
          return res
            .status(403)
            .json({ message: "Some participants are not in your team" });
        meeting.participants = participants;
      }
      if (date) meeting.date = date;
    } else {
      return res.status(403).json({ message: "Not authorized" });
    }
    await meeting.save();
    res.json({ message: "Meeting updated", meeting });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Role-based delete meeting
exports.deleteMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    const meeting = await Meeting.findById(id);
    if (!meeting) return res.status(404).json({ message: "Meeting not found" });
    const { role, _id } = req.user;
    if (
      role === "Admin" ||
      (role === "Manager" && meeting.scheduledBy.toString() === _id.toString())
    ) {
      await Meeting.findByIdAndDelete(id);
      return res.json({ message: "Meeting deleted" });
    } else {
      return res.status(403).json({ message: "Not authorized" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// رؤية الاجتماعات حسب الدور
exports.getMeetings = async (req, res) => {
  try {
    const { role, id } = req.user;

    let meetings;
    if (role === "Admin") {
      meetings = await Meeting.find().populate(
        "participants scheduledBy",
        "name role"
      );
    } else if (role === "Manager") {
      meetings = await Meeting.find({ scheduledBy: id }).populate(
        "participants scheduledBy",
        "name role"
      );
    } else {
      meetings = await Meeting.find({ participants: id }).populate(
        "scheduledBy",
        "name role"
      );
    }

    res.json(meetings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ...existing code...
