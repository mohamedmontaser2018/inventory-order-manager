const express = require("express");
const User = require("../models/User");
const { signToken } = require("../middleware/auth");

const router = express.Router();

router.post("/register", (req, res) => {
  const { email, password, name, role } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: "email, password, and name are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "password must be at least 6 characters" });
  }
  if (User.findByEmail(email)) {
    return res.status(409).json({ error: "An account with this email already exists" });
  }

  const allowedRole = role === "admin" ? "admin" : "staff";
  const user = User.create({ email, password, name, role: allowedRole });
  const token = signToken(user);
  res.status(201).json({ user, token });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "email and password are required" });
  }
  const user = User.findByEmail(email);
  if (!user || !User.verifyPassword(user, password)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  const token = signToken(user);
  const { password_hash, ...safeUser } = user;
  res.json({ user: safeUser, token });
});

module.exports = router;
