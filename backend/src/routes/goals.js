import { Router } from "express";
import Goal from "../models/Goal.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.get("/", asyncHandler(async (req, res) => res.json({ items: await Goal.find({ user: req.user.id }).sort({ createdAt: -1 }) })));
router.post("/", asyncHandler(async (req, res) => {
  const { title, targetAmount, currentAmount = 0, targetDate } = req.body;
  if (!title || !Number.isFinite(Number(targetAmount)) || Number(targetAmount) <= 0) return res.status(400).json({ message: "Goal title and positive target amount are required." });
  const item = await Goal.create({ user: req.user.id, title, targetAmount: Number(targetAmount), currentAmount: Number(currentAmount), targetDate: targetDate || undefined, status: Number(currentAmount) >= Number(targetAmount) ? "completed" : "active" });
  res.status(201).json({ item });
}));
router.patch("/:id", asyncHandler(async (req, res) => {
  const update = {};
  for (const key of ["title", "targetAmount", "currentAmount", "targetDate"]) if (req.body[key] !== undefined) update[key] = req.body[key];
  const item = await Goal.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, update, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ message: "Goal not found." });
  if (item.currentAmount >= item.targetAmount && item.status !== "completed") { item.status = "completed"; await item.save(); }
  res.json({ item });
}));
router.delete("/:id", asyncHandler(async (req, res) => {
  const item = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!item) return res.status(404).json({ message: "Goal not found." });
  res.json({ message: "Goal deleted." });
}));
export default router;
