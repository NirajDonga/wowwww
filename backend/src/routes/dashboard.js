import { Router } from "express";
import mongoose from "mongoose";
import Expense from "../models/Expense.js";
import Budget from "../models/Budget.js";
import Goal from "../models/Goal.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.get("/", asyncHandler(async (req, res) => {
  const now = new Date(), start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)), end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  const match = { user: new mongoose.Types.ObjectId(req.user.id), date: { $gte: start, $lt: end } };
  const [totals, categories, recent, budgets, goals, allTime] = await Promise.all([
    Expense.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }]),
    Expense.aggregate([{ $match: match }, { $group: { _id: "$category", total: { $sum: "$amount" } } }, { $sort: { total: -1 } }]),
    Expense.find({ user: req.user.id }).sort({ date: -1 }).limit(6),
    Budget.countDocuments({ user: req.user.id, month: `${now.getUTCFullYear()}-${String(now.getUTCMonth()+1).padStart(2,"0")}` }),
    Goal.countDocuments({ user: req.user.id, status: "active" }),
    Expense.aggregate([{ $match: { user: new mongoose.Types.ObjectId(req.user.id) } }, { $group: { _id: null, total: { $sum: "$amount" } } }])
  ]);
  res.json({ monthTotal: totals[0]?.total || 0, monthCount: totals[0]?.count || 0, allTimeTotal: allTime[0]?.total || 0, categories: categories.map(x => ({ name: x._id, value: x.total })), recent, budgetCount: budgets, activeGoals: goals });
}));
export default router;
