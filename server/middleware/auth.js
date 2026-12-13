const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const getUserFromHeader = async (req) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
  return User.findById(decoded.id);
};

// Requires a valid token
exports.protect = asyncHandler(async (req, res, next) => {
  const user = await getUserFromHeader(req);
  if (!user) {
    res.status(401);
    throw new Error("Not authorized, token missing or user not found");
  }
  req.user = user;
  next();
});

// Token optional (used to compute likedByCurrentUser on public routes)
exports.optionalAuth = async (req, res, next) => {
  try {
    req.user = await getUserFromHeader(req);
  } catch (e) {
    req.user = null;
  }
  next();
};

// Role-based access
exports.authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      return next(new Error("Forbidden: insufficient permissions"));
    }
    next();
  };