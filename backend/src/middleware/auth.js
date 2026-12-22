import jwt from "jsonwebtoken";
export function requireAuth(req, res, next) {
  const token = req.cookies?.ww_token;
  if (!token) return res.status(401).json({ message: "Please log in." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub };
    next();
  } catch {
    res.clearCookie("ww_token");
    return res.status(401).json({ message: "Session expired. Please log in again." });
  }
}
