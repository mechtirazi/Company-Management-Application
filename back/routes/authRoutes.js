const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");

// التسجيل والدخول
router.post("/register", register); // Admin فقط في المستقبل
router.post("/login", login);

module.exports = router;
