const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teamController');

// POST /api/teams/ - create a new team
router.post('/', teamController.createTeam);

// GET /api/teams/ - list teams
router.get('/', teamController.listTeams);

// GET /api/teams/:id - get team by id
router.get('/:id', teamController.getTeam);

// PUT /api/teams/:id - update team
router.put('/:id', teamController.updateTeam);

// DELETE /api/teams/:id - delete team
router.delete('/:id', teamController.deleteTeam);

module.exports = router;
