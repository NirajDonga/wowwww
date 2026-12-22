import { Router } from "express";
import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import Expense from "../models/Expense.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.get("/expenses.xlsx", asyncHandler(async (req, res) => {
  const items = await Expense.find({ user: req.user.id }).sort({ date: -1 }).lean();
  const workbook = new ExcelJS.Workbook(), sheet = workbook.addWorksheet("Expenses");
  sheet.columns = [
    { header: "Date", key: "date", width: 16 }, { header: "Description", key: "description", width: 30 },
    { header: "Category", key: "category", width: 18 }, { header: "Merchant", key: "merchant", width: 20 },
    { header: "Amount", key: "amount", width: 14 }, { header: "Currency", key: "currency", width: 12 },
    { header: "Payment Method", key: "paymentMethod", width: 18 }
  ];
  sheet.getRow(1).font = { bold: true };
  items.forEach(x => sheet.addRow({ ...x, date: new Date(x.date).toISOString().slice(0,10) }));
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", 'attachment; filename="wealthwise-expenses.xlsx"');
  await workbook.xlsx.write(res); res.end();
}));
router.get("/expenses.pdf", asyncHandler(async (req, res) => {
  const items = await Expense.find({ user: req.user.id }).sort({ date: -1 }).limit(500).lean();
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", 'attachment; filename="wealthwise-expenses.pdf"');
  const doc = new PDFDocument({ margin: 45, size: "A4" }); doc.pipe(res);
  doc.fontSize(20).text("Wealthwise — Expense Report"); doc.moveDown();
  doc.fontSize(9).text(`Generated ${new Date().toLocaleString()}`); doc.moveDown();
  items.forEach((x, i) => {
    if (doc.y > 740) doc.addPage();
    doc.fontSize(9).text(`${new Date(x.date).toISOString().slice(0,10)}  |  ${x.category}  |  ${x.description}  |  ${x.currency} ${Number(x.amount).toFixed(2)}`);
  });
  doc.end();
}));
export default router;
