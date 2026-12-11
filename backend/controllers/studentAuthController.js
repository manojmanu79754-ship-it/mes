import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export async function loginStudent(req, res) {
  try {
    const rawUsn = typeof req.body?.usn === "string" ? req.body.usn.trim().toUpperCase() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!rawUsn || !password) {
      return res.status(400).json({ message: "USN and password are required." });
    }

    const result = await pool.query(
      "SELECT id, full_name, usn, email, password_hash, role FROM users WHERE UPPER(usn) = $1 AND role = 'student'",
      [rawUsn]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid USN or password." });
    }

    const user = result.rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid USN or password." });
    }

    const token = jwt.sign(
      { id: user.id, usn: user.usn, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      token,
      student: {
        name: user.full_name,
        usn: user.usn,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Student login error:", error);
    return res.status(500).json({ message: "Server error during login." });
  }
}

export async function getStudentProfile(req, res) {
  try {
    const result = await pool.query(
      "SELECT full_name, usn, email FROM users WHERE id = $1 AND role = 'student'",
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Student profile not found." });
    }

    const student = result.rows[0];
    return res.status(200).json({
      student: {
        name: student.full_name,
        usn: student.usn,
        email: student.email,
      },
    });
  } catch (error) {
    console.error("Get student profile error:", error);
    return res.status(500).json({ message: "Failed to load student profile." });
  }
}

export async function updateStudentPassword(req, res) {
  try {
    const currentPassword =
      typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
    const newPassword =
      typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Current password and new password are required." });
    }

    if (newPassword.length < 8) {
      return res
        .status(400)
        .json({ message: "New password must be at least 8 characters long." });
    }

    const result = await pool.query(
      "SELECT password_hash FROM users WHERE id = $1 AND role = 'student'",
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Student account not found." });
    }

    const matches = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
    if (!matches) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await pool.query("UPDATE users SET password_hash = $1 WHERE id = $2", [
      newHash,
      req.user.id,
    ]);

    return res.status(200).json({ message: "Password updated successfully." });
  } catch (error) {
    console.error("Update student password error:", error);
    return res.status(500).json({ message: "Failed to update password." });
  }
}

export function logoutStudent(_req, res) {
  return res.status(200).json({ message: "Logged out successfully." });
}
