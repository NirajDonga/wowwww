import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });
const cookieOptions = () => ({
  httpOnly: true, sameSite: "lax", secure: process.env.COOKIE_SECURE === "true",
  maxAge: 7 * 24 * 60 * 60 * 1000, path: "/"
});
router.post("/register", authLimit, asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || !email?.trim() || !password || password.length < 8)
    return res.status(400).json({ message: "Name, email and a password of at least 8 characters are required." });
  const normalized = email.toLowerCase().trim();
  if (await User.findOne({ email: normalized })) return res.status(409).json({ message: "An account with this email already exists." });
  const user = await User.create({ name: name.trim(), email: normalized, passwordHash: await bcrypt.hash(password, 12) });
  const token = jwt.sign({}, process.env.JWT_SECRET, { subject: user.id, expiresIn: "7d" });
  res.cookie("ww_token", token, cookieOptions()).status(201).json({ user: { id: user.id, name: user.name, email: user.email, currency: user.currency } });
}));
router.post("/login", authLimit, asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email?.toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(req.body.password || "", user.passwordHash)))
    return res.status(401).json({ message: "Invalid email or password." });
  const token = jwt.sign({}, process.env.JWT_SECRET, { subject: user.id, expiresIn: "7d" });
  res.cookie("ww_token", token, cookieOptions()).json({ user: { id: user.id, name: user.name, email: user.email, currency: user.currency } });
}));
router.post("/logout", (req, res) => { res.clearCookie("ww_token", { httpOnly: true, sameSite: "lax", secure: process.env.COOKIE_SECURE === "true", path: "/" }); res.json({ message: "Logged out." }); });
router.get("/me", requireAuth, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("name email currency");
  if (!user) return res.status(401).json({ message: "User not found." });
  res.json({ user: { id: user.id, name: user.name, email: user.email, currency: user.currency } });
}));
export default router;
