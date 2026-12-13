const crypto = require("crypto");
const User = require("../models/User");
const firebase = require("../config/firebase");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");
const uploadImage = require("../utils/uploadImage");

const userPayload = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  avatar: u.avatar,
  role: u.role,
});

// POST /api/auth/register  (multipart/form-data: name, email, password, avatar)
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email and password are required");
  }
  if (password.length < 6) {
    res.status(400);
    throw new Error("Password must be at least 6 characters");
  }
  if (await User.findOne({ email: email.toLowerCase() })) {
    res.status(400);
    throw new Error("Email already registered");
  }

  let avatar = "";
  if (req.file) avatar = await uploadImage(req.file.buffer, "xblogapp/avatars");

  const user = await User.create({ name, email, password, avatar });
  res.status(201).json({ success: true, token: generateToken(user._id), user: userPayload(user) });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }
  res.json({ success: true, token: generateToken(user._id), user: userPayload(user) });
});

// POST /api/auth/google   body: { idToken }  (Firebase ID token from the client)
exports.googleLogin = asyncHandler(async (req, res) => {
  const { idToken } = req.body;
  if (!idToken) {
    res.status(400);
    throw new Error("Firebase idToken is required");
  }
  if (!firebase.isFirebaseConfigured()) {
    res.status(500);
    throw new Error("Firebase is not configured on the server");
  }

  const decoded = await firebase.verifyIdToken(idToken);
  const email = decoded.email.toLowerCase();

  let user = await User.findOne({ email });
  if (!user) {
    // fallback user creation with a random password
    user = await User.create({
      name: decoded.name || email.split("@")[0],
      email,
      password: crypto.randomBytes(16).toString("hex"),
      avatar: decoded.picture || "",
    });
  }
  res.json({ success: true, token: generateToken(user._id), user: userPayload(user) });
});