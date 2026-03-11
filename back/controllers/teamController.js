const Team = require('../models/Team');
const Department = require('../models/Department');
const User = require('../models/User');

/**
 * ✅ CREATE TEAM
 */
exports.createTeam = async (req, res) => {
  try {
    const { name, departmentId, employeeIds } = req.body;

    if (!name || !departmentId)
      return res.status(400).json({ error: 'name and departmentId are required' });

    // ensure department exists
    const dept = await Department.findById(departmentId);
    if (!dept) return res.status(404).json({ error: 'Department not found' });

    // validate employees
    const validEmployees = Array.isArray(employeeIds) && employeeIds.length > 0
      ? await User.find({ _id: { $in: employeeIds } }).select('_id')
      : [];

    const team = new Team({
      name,
      department: departmentId,
      employees: validEmployees.map(e => e._id),
    });

    await team.save();

    // ✅ Correct populate
    const populated = await Team.findById(team._id)
      .populate('department', 'name')
      .populate('employees', 'name email');

    res.status(201).json(populated);

  } catch (err) {
    console.error('teamController.createTeam error', err);
    res.status(500).json({ error: 'Failed to create team', details: err.message });
  }
};


/**
 * ✅ LIST ALL TEAMS
 */
exports.listTeams = async (req, res) => {
  try {
    const teams = await Team.find()
      .populate('department', 'name')
      .populate('employees', 'name email');
    res.json(teams);
  } catch (err) {
    console.error('teamController.listTeams error', err);
    res.status(500).json({ error: 'Failed to list teams', details: err.message });
  }
};

/**
 * ✅ GET SINGLE TEAM
 */
exports.getTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const team = await Team.findById(id)
      .populate('department', 'name')
      .populate('employees', 'name email');

    if (!team)
      return res.status(404).json({ error: 'Team not found' });

    res.json(team);
  } catch (err) {
    console.error('teamController.getTeam error', err);
    res.status(500).json({ error: 'Failed to get team', details: err.message });
  }
};

/**
 * ✅ UPDATE TEAM (Fix: Append employees instead of replacing)
 */
exports.updateTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, departmentId, employeeIds } = req.body;

    const team = await Team.findById(id);
    if (!team)
      return res.status(404).json({ error: 'Team not found' });

    // Update name
    if (name) team.name = name;

    // Update department if provided
    if (departmentId) {
      const dept = await Department.findById(departmentId);
      if (!dept)
        return res.status(404).json({ error: 'Department not found' });
      team.department = departmentId;
    }

    // ✅ Merge employees instead of replacing completely
    if (Array.isArray(employeeIds) && employeeIds.length > 0) {
      const validEmployees = await User.find({ _id: { $in: employeeIds } }).select('_id');
      const newIds = validEmployees.map(e => e._id.toString());

      const existingIds = team.employees.map(e => e.toString());
      const merged = [...new Set([...existingIds, ...newIds])]; // avoid duplicates

      team.employees = merged;
    }

    await team.save();
    const populated = await team.populate('department', 'name').populate('employees', 'name email');

    res.json(populated);
  } catch (err) {
    console.error('teamController.updateTeam error', err);
    res.status(500).json({ error: 'Failed to update team', details: err.message });
  }
};

/**
 * ✅ DELETE TEAM
 */
exports.deleteTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const team = await Team.findByIdAndDelete(id);
    if (!team)
      return res.status(404).json({ error: 'Team not found' });

    res.json({ success: true });
  } catch (err) {
    console.error('teamController.deleteTeam error', err);
    res.status(500).json({ error: 'Failed to delete team', details: err.message });
  }
};

