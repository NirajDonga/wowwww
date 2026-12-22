import { Router } from "express";
import mongoose from "mongoose";
import Budget from "../models/Budget.js";
import Expense from "../models/Expense.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.get("/", asyncHandler(async (req, res) => {
  const budgets = await Budget.find({ user: req.user.id }).sort({ month: -1, category: 1 });
  const result = await Promise.all(budgets.map(async b => {
    const [year, month] = b.month.split("-").map(Number);
    const start = new Date(Date.UTC(year, month - 1, 1)), end = new Date(Date.UTC(year, month, 1));
    const agg = await Expense.aggregate([{ $match: { user: new mongoose.Types.ObjectId(req.user.id), category: b.category, date: { $gte: start, $lt: end } } }, { $group: { _id: null, spent: { $sum: "$amount" } } }]);
    return { ...b.toObject(), spent: agg[0]?.spent || 0 };
  }));
  res.json({ items: result });
}));
router.post("/", asyncHandler(async (req, res) => {
  const { category, amount, month, alertThreshold = 80 } = req.body;
  if (!category || !Number.isFinite(Number(amount)) || Number(amount) <= 0 || !/^\d{4}-\d{2}$/.test(month || ""))
    return res.status(400).json({ message: "Valid category, positive amount and YYYY-MM month are required." });
  const item = await Budget.findOneAndUpdate({ user: req.user.id, category, month }, { amount: Number(amount), alertThreshold: Number(alertThreshold) }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true });
  res.status(201).json({ item });
}));
router.delete("/:id", asyncHandler(async (req, res) => {
  const item = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!item) return res.status(404).json({ message: "Budget not found." });
  res.json({ message: "Budget deleted." });
}));
export default router;
