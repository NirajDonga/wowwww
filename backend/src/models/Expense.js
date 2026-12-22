import mongoose from "mongoose";
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  amount: { type: Number, required: true, min: 0.01 },
  currency: { type: String, default: "INR" },
  category: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true, maxlength: 180 },
  merchant: { type: String, default: "" },
  paymentMethod: { type: String, default: "Other" },
  date: { type: Date, required: true },
  source: { type: String, enum: ["manual", "csv", "xlsx"], default: "manual" },
  importKey: { type: String }
}, { timestamps: true });
schema.index({ user: 1, date: -1 });
schema.index({ user: 1, importKey: 1 }, {
  unique: true, partialFilterExpression: {
    importKey: { $type: "string" }
  }
});
export default mongoose.model("Expense", schema);
