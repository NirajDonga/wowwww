import { Router } from "express";
import Notification from "../models/Notification.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.get("/", asyncHandler(async (req, res) => res.json({ items: await Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50) })));
router.patch("/:id/read", asyncHandler(async (req, res) => {
  const item = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, { read: true }, { new: true });
  if (!item) return res.status(404).json({ message: "Notification not found." });
  res.json({ item });
}));
router.patch("/read-all", asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user.id }, { read: true });
  res.json({ message: "Notifications marked as read." });
}));
export default router;
