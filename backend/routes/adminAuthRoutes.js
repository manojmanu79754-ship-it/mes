import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { verifyToken, requireAdmin } from "../middleware/authMiddleware.js";

export function createAdminAuthRouter(pool) {
  const router = Router();

  // POST /api/auth/admin/login
  router.post("/login", async (req, res) => {
    try {
      const identifier = (req.body?.email || req.body?.usn || "").toString().trim();
      const password = req.body?.password || "";

      if (!identifier || !password) {
        return res.status(400).json({ message: "Email/ID and password are required." });
      }

      const { rows } = await pool.query(
        `SELECT id, full_name, usn, email, password_hash, role
         FROM users
         WHERE (LOWER(email) = LOWER($1) OR UPPER(usn) = UPPER($1))
           AND role = 'admin'
         LIMIT 1`,
        [identifier]
      );

      const admin = rows[0];
      if (!admin || !admin.password_hash) {
        return res.status(401).json({ message: "Invalid admin credentials." });
      }

      const isMatch = await bcrypt.compare(password, admin.password_hash);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid admin credentials." });
      }

      const token = jwt.sign(
        { id: admin.id, email: admin.email, usn: admin.usn, role: "admin" },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.json({
        token,
        admin: {
          id: admin.id,
          name: admin.full_name,
          email: admin.email,
          usn: admin.usn,
          role: admin.role,
        },
      });
    } catch (err) {
      console.error("Admin login error:", err);
      return res.status(500).json({ message: "Unable to sign in right now." });
    }
  });

  // GET /api/auth/admin/me
  router.get("/me", verifyToken, requireAdmin, async (req, res) => {
    try {
      const { rows } = await pool.query(
        `SELECT id, full_name, usn, email, role FROM users WHERE id = $1 LIMIT 1`,
        [req.user.id]
      );
      if (!rows[0]) {
        return res.status(404).json({ message: "Admin not found." });
      }
      return res.json({
        admin: {
          id: rows[0].id,
          name: rows[0].full_name,
          email: rows[0].email,
          usn: rows[0].usn,
          role: rows[0].role,
        },
      });
    } catch (err) {
      console.error("Admin me error:", err);
      return res.status(500).json({ message: "Failed to load admin profile." });
    }
  });

  return router;
}