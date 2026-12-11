import express from "express";
import {
  loginStudent,
  getStudentProfile,
  updateStudentPassword,
  logoutStudent,
} from "../controllers/studentAuthController.js";
import { authenticateToken, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/auth/student/login", loginStudent);
router.post("/auth/student/logout", logoutStudent);
router.get("/student/profile", authenticateToken, requireRole("student"), getStudentProfile);
router.put("/student/password", authenticateToken, requireRole("student"), updateStudentPassword);

export default router;
