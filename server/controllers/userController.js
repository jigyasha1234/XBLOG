const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/users/me
exports.getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// GET /api/users  (admin)
exports.getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, users });
});

// PUT /api/users/me  body: { name, avatar }
exports.updateMe = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.name !== undefined) {
    if (!req.body.name.trim()) {
      res.status(400);
      throw new Error("Name cannot be empty");
    }
    updates.name = req.body.name.trim();
  }
  if (req.body.avatar !== undefined) updates.avatar = req.body.avatar;

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });
  res.json({ success: true, user });
});