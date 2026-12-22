import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/database.js";
const PORT = process.env.PORT || 5000;
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET must be set to a random string of at least 32 characters.");
  process.exit(1);
}
try {
  await connectDB();
  app.listen(PORT, () => console.log(`Wealthwise API listening on http://localhost:${PORT}`));
} catch (error) {
  console.error("Startup failed:", error.message);
  process.exit(1);
}
