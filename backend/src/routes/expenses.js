import { Router } from "express";
import crypto from "node:crypto";
import { parse } from "csv-parse/sync";
import ExcelJS from "exceljs";
import Expense from "../models/Expense.js";
import Notification from "../models/Notification.js";
import Budget from "../models/Budget.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
const ownerQuery = (req) => ({ user: req.user.id });
router.get("/", asyncHandler(async (req, res) => {
  const { search = "", category, from, to, page = 1, limit = 100 } = req.query;
  const query = ownerQuery(req);
  if (category) query.category = category;
  if (from || to) query.date = { ...(from ? { $gte: new Date(from) } : {}), ...(to ? { $lte: new Date(`${to}T23:59:59.999Z`) } : {}) };
  if (search) query.$or = [{ description: { $regex: search, $options: "i" } }, { merchant: { $regex: search, $options: "i" } }];
  const p = Math.max(1, Number(page)), n = Math.min(200, Math.max(1, Number(limit)));
  const [items, total] = await Promise.all([Expense.find(query).sort({ date: -1, createdAt: -1 }).skip((p - 1) * n).limit(n), Expense.countDocuments(query)]);
  res.json({ items, total, page: p, pages: Math.ceil(total / n) });
}));
router.post("/", asyncHandler(async (req, res) => {
  const { amount, category, description, date, merchant = "", paymentMethod = "Other", currency = "INR" } = req.body;
  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0 || !category || !description || !date || Number.isNaN(new Date(date).getTime()))
    return res.status(400).json({ message: "Valid amount, category, description and date are required." });
  const item = await Expense.create({ user: req.user.id, amount: Number(amount), category, description, date: new Date(date), merchant, paymentMethod, currency });
  await checkBudget(req.user.id, item);
  res.status(201).json({ item });
}));
router.patch("/:id", asyncHandler(async (req, res) => {
  const allowed = ["amount", "category", "description", "date", "merchant", "paymentMethod", "currency"];
  const update = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)));
  if (update.amount !== undefined && Number(update.amount) <= 0) return res.status(400).json({ message: "Amount must be positive." });
  const item = await Expense.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, update, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ message: "Expense not found." });
  res.json({ item });
}));
router.delete("/:id", asyncHandler(async (req, res) => {
  const item = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!item) return res.status(404).json({ message: "Expense not found." });
  res.json({ message: "Expense deleted." });
}));
router.post("/import", asyncHandler(async (req, res) => {
  let rows = [];
  let source = "csv";

  if (typeof req.body.xlsxBase64 === "string" && req.body.xlsxBase64.trim()) {
    source = "xlsx";
    const encoded = req.body.xlsxBase64.replace(/^data:.*?;base64,/, "");
    const buffer = Buffer.from(encoded, "base64");
    if (!buffer.length) return res.status(400).json({ message: "The Excel file is empty or invalid." });
    if (buffer.length > 2 * 1024 * 1024) return res.status(413).json({ message: "Excel file is too large (maximum 2 MB)." });

    const workbook = new ExcelJS.Workbook();
    try {
      await workbook.xlsx.load(buffer);
    } catch {
      return res.status(400).json({ message: "Could not read this Excel file. Please upload a valid .xlsx workbook." });
    }

    const sheet = workbook.worksheets[0];
    if (!sheet || sheet.rowCount < 2) {
      return res.status(400).json({ message: "The Excel sheet must contain a header row and at least one expense row." });
    }

    const normalizeHeader = (value) => String(value ?? "").trim().toLowerCase().replace(/[ _-]+/g, "");
    const headers = sheet.getRow(1).values.slice(1).map(normalizeHeader);
    const aliases = {
      amount: ["amount"],
      date: ["date", "expensedate", "transactiondate"],
      description: ["description", "details", "particulars"],
      category: ["category", "expensecategory"],
      merchant: ["merchant", "payee", "vendor"],
      paymentMethod: ["paymentmethod", "payment", "paymenttype"],
      currency: ["currency"]
    };
    const columns = {};
    for (const field of Object.keys(aliases)) {
      columns[field] = headers.findIndex((header) => aliases[field].includes(header));
    }

    rows = [];
    for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber++) {
      const row = sheet.getRow(rowNumber);
      if (row.values.slice(1).every((value) => value == null || String(value).trim() === "")) continue;
      const record = {};
      for (const [field, index] of Object.entries(columns)) {
        if (index < 0) continue;
        const cell = row.getCell(index + 1);
        let value = cell.value;
        if (value && typeof value === "object" && !(value instanceof Date)) {
          if ("result" in value) value = value.result;
          else if ("text" in value) value = value.text;
          else if ("richText" in value) value = value.richText.map(part => part.text).join("");
        }
        if (field === "date" && typeof value === "number") {
          value = new Date(Date.UTC(1899, 11, 30) + value * 86400000);
        }
        record[field] = value instanceof Date ? value.toISOString().slice(0, 10) : value == null ? "" : String(value).trim();
      }
      record.__rowNumber = rowNumber;
      rows.push(record);
    }
  } else {
    const csv = req.body.csv;
    if (typeof csv !== "string" || !csv.trim()) return res.status(400).json({ message: "Upload a .csv or .xlsx file." });
    if (csv.length > 2_000_000) return res.status(413).json({ message: "CSV file is too large (maximum 2 MB)." });
    try {
      rows = parse(csv, { columns: true, skip_empty_lines: true, trim: true, bom: true });
    } catch {
      return res.status(400).json({ message: "Could not read the CSV file. Check its format and column headers." });
    }
  }

  const created = [], errors = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const amount = Number(r.amount);
    const date = new Date(r.date);
    const rowNumber = r.__rowNumber || i + 2;
    if (!Number.isFinite(amount) || amount <= 0 || !r.category || !r.description || !r.date || Number.isNaN(date.getTime())) {
      errors.push({ row: rowNumber, message: "Expected positive amount, valid date, description and category." });
      continue;
    }
    const importKey = crypto.createHash("sha256")
      .update([req.user.id, amount, date.toISOString(), r.description, r.category].join("|"))
      .digest("hex");
    try {
      const item = await Expense.create({
        user: req.user.id, amount, date,
        description: String(r.description).trim(), category: String(r.category).trim(),
        merchant: r.merchant || "", paymentMethod: r.paymentMethod || "Other",
        currency: r.currency || "INR", source, importKey
      });
      created.push(item);
      await checkBudget(req.user.id, item);
    } catch (e) {
      if (e.code !== 11000) throw e;
      errors.push({ row: rowNumber, message: "Duplicate transaction skipped." });
    }
  }

  res.status(201).json({ imported: created.length, skipped: errors.length, errors });
}));
async function checkBudget(userId, expense) {
  const month = `${expense.date.getUTCFullYear()}-${String(expense.date.getUTCMonth() + 1).padStart(2, "0")}`;
  const budget = await Budget.findOne({ user: userId, category: expense.category, month });
  if (!budget) return;
  const start = new Date(`${month}-01T00:00:00.000Z`);
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
  const total = await Expense.aggregate([{ $match: { user: expense.user, category: expense.category, date: { $gte: start, $lt: end } } }, { $group: { _id: null, total: { $sum: "$amount" } } }]);
  const spent = total[0]?.total || 0, ratio = spent / budget.amount * 100;
  if (ratio >= budget.alertThreshold) {
    const exists = await Notification.findOne({ user: userId, type: "budget", message: `${budget.category} budget is at ${Math.floor(ratio)}% for ${month}.` });
    if (!exists) await Notification.create({ user: userId, type: "budget", title: "Budget alert", message: `${budget.category} budget is at ${Math.floor(ratio)}% for ${month}.` });
  }
}
export default router;
