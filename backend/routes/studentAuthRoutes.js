import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { verifyToken } from "../middleware/authMiddleware.js";

export function createAuthRouter(pool) {
  const router = Router();

  // POST /api/auth/student/login
  router.post("/student/login", async (req, res) => {
    try {
      const usn = (req.body?.usn || "").toString().trim().toUpperCase();
      const password = req.body?.password || "";

      if (!usn || !password) {
        return res.status(400).json({ message: "USN and password are required." });
      }

      const { rows } = await pool.query(
        `SELECT id, full_name, usn, email, password_hash, role
         FROM users
         WHERE UPPER(usn) = $1
         LIMIT 1`,
        [usn]
      );

      const user = rows[0];
      if (!user || !user.password_hash) {
        return res.status(401).json({ message: "Invalid USN or password." });
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid USN or password." });
      }

      const token = jwt.sign(
        { id: user.id, usn: user.usn, role: user.role || "student" },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.json({
        token,
        student: {
          id: user.id,
          name: user.full_name,
          full_name: user.full_name,
          usn: user.usn,
          email: user.email,
        },
      });
    } catch (err) {
      console.error("Student login error:", err);
      return res.status(500).json({ message: "Unable to sign in right now. Please try again." });
    }
  });

  // GET /api/auth/student/profile
  router.get("/student/profile", verifyToken, async (req, res) => {
    try {
      const { rows } = await pool.query(
        `SELECT id, full_name, usn, email, role
         FROM users
         WHERE id = $1
         LIMIT 1`,
        [req.user.id]
      );

      const user = rows[0];
      if (!user) {
        return res.status(404).json({ message: "Student profile not found." });
      }

      return res.json({
        student: {
          id: user.id,
          name: user.full_name,
          full_name: user.full_name,
          usn: user.usn,
          email: user.email,
        },
      });
    } catch (err) {
      console.error("Fetch student profile error:", err);
      return res.status(500).json({ message: "Failed to load student profile." });
    }
  });

  // PUT /api/auth/student/password
  router.put("/student/password", verifyToken, async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body || {};

      if (!currentPassword || !newPassword) {
        return res
          .status(400)
          .json({ message: "Current password and new password are required." });
      }

      if (newPassword.length < 6) {
        return res
          .status(400)
          .json({ message: "New password must be at least 6 characters long." });
      }

      const { rows } = await pool.query(
        `SELECT id, password_hash FROM users WHERE id = $1 LIMIT 1`,
        [req.user.id]
      );

      const user = rows[0];
      if (!user) {
        return res.status(404).json({ message: "User not found." });
      }

      const isValid = await bcrypt.compare(currentPassword, user.password_hash);
      if (!isValid) {
        return res.status(401).json({ message: "Current password is incorrect." });
      }

      const nextHash = await bcrypt.hash(newPassword, 12);
      await pool.query(`UPDATE users SET password_hash = $1 WHERE id = $2`, [
        nextHash,
        user.id,
      ]);

      return res.json({ message: "Password updated successfully." });
    } catch (err) {
      console.error("Update password error:", err);
      return res.status(500).json({ message: "Failed to update password." });
    }
  });

  return router;
}
