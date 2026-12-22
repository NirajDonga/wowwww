import mongoose from "mongoose";
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  targetAmount: { type: Number, required: true, min: 0.01 },
  currentAmount: { type: Number, default: 0, min: 0 },
  targetDate: { type: Date },
  status: { type: String, enum: ["active", "completed"], default: "active" }
}, { timestamps: true });
export default mongoose.model("Goal", schema);
