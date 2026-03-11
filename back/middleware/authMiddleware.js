const jwt = require("jsonwebtoken");
const User = require("../models/User");

const verifyToken = async (req, res, next) => {
  const token = req.headers["authorization"];

  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    // إزالة كلمة "Bearer " لو موجودة
    const actualToken = token.startsWith("Bearer ") ? token.slice(7, token.length) : token;

    const decoded = jwt.verify(actualToken, process.env.JWT_SECRET);
    // Normalize payload so controllers can use either .id or ._id
    const idValue = decoded?.id || decoded?._id || null;
    req.user = {
      ...decoded,
      id: idValue,
      _id: idValue,
      role: decoded?.role,
    };
    next(); // يسمح للـController يشتغل
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = verifyToken;
