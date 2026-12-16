import "dotenv/config";
import express from "express";
import cors from "cors";
import pg from "pg";
import { createAuthRouter } from "./routes/studentAuthRoutes.js";
import { createAdminAuthRouter } from "./routes/adminAuthRoutes.js";
import { createMenuRouter } from "./routes/menuRoutes.js";

const { Pool } = pg;

const app = express();
const PORT = process.env.PORT || 5000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes("localhost")
    ? false
    : { rejectUnauthorized: false },
});

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    return res.json({ status: "ok", database: "connected" });
  } catch (err) {
    console.error("Health check error:", err);
    return res.status(500).json({ status: "error", database: "disconnected" });
  }
});

app.use("/api/auth", createAuthRouter(pool));
app.use("/api/auth/admin", createAdminAuthRouter(pool));
app.use("/api/menu", createMenuRouter(pool));

app.use((req, res) => {
  return res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});