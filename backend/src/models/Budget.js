import mongoose from "mongoose";
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  category: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0.01 },
  month: { type: String, required: true, match: /^\d{4}-\d{2}$/ },
  alertThreshold: { type: Number, default: 80, min: 1, max: 100 }
}, { timestamps: true });
schema.index({ user: 1, category: 1, month: 1 }, { unique: true });
export default mongoose.model("Budget", schema);
