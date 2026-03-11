const express = require("express");
const router = express.Router();

// Load modules defensively (handles both named exports and default export functions)
const employeeControllerModule = require("../controllers/employeeController");
const authModule = require("../middleware/authMiddleware");

// Resolve handlers whether module exports a function directly or named properties
const getEmployeesRaw = typeof employeeControllerModule === "function" ? employeeControllerModule : employeeControllerModule.getEmployees;
const getMeRaw = typeof employeeControllerModule === "function" ? employeeControllerModule.getMe : employeeControllerModule.getMe;
const verifyTokenRaw = typeof authModule === "function" ? authModule : authModule.verifyToken;

// Ensure each resolved value is a function; if not, provide a safe handler to avoid router throwing
const ensureHandler = (fn, name, isMiddleware = false) => {
	// middleware should accept (req, res, next); route handlers (req, res)
	if (typeof fn === "function") return fn;
	if (isMiddleware) {
		return (req, res, next) => res.status(500).json({ message: `${name} is not defined or not a function` });
	}
	return (req, res) => res.status(500).json({ message: `${name} is not defined or not a function` });
};

const getEmployees = ensureHandler(getEmployeesRaw, "getEmployees");
const getMe = ensureHandler(getMeRaw, "getMe");
const verifyToken = ensureHandler(verifyTokenRaw, "verifyToken", true);

// GET /api/employees - Get all employees
router.get("/", verifyToken, getEmployees);
// GET /api/employees/me - Get own profile
router.get("/me", verifyToken, getMe);

module.exports = router;
