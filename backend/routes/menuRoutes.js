import { Router } from "express";
import { verifyToken, requireAdmin } from "../middleware/authMiddleware.js";

const DAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
const VALID_MEALS = ["BREAKFAST", "LUNCH", "SNACKS", "DINNER"];

function getTodayDayName() {
  return DAYS[new Date().getDay()];
}

function groupByMeal(rows) {
  const grouped = {
    BREAKFAST: [],
    LUNCH: [],
    SNACKS: [],
    DINNER: [],
  };

  for (const row of rows) {
    const meal = (row.meal_type || "").toUpperCase();
    if (grouped[meal]) {
      grouped[meal].push(row);
    }
  }
  return grouped;
}

export function createMenuRouter(pool) {
  const router = Router();

  // GET /api/menu/today
  router.get("/today", async (req, res) => {
    try {
      const day = (req.query?.day || getTodayDayName()).toString().trim().toUpperCase();
      const { rows } = await pool.query(
        `SELECT id, day_of_week, meal_type, item_name, description, is_available
         FROM menu_items
         WHERE UPPER(day_of_week) = $1
         ORDER BY id ASC`,
        [day]
      );

      return res.json({
        day,
        items: rows,
        meals: groupByMeal(rows),
      });
    } catch (err) {
      console.error("GET /api/menu/today error:", err);
      return res.status(500).json({ message: "Failed to fetch today's menu." });
    }
  });

  // GET /api/menu/weekly
  router.get("/weekly", async (req, res) => {
    try {
      const { rows } = await pool.query(
        `SELECT id, day_of_week, meal_type, item_name, description, is_available
         FROM menu_items
         ORDER BY id ASC`
      );

      const orderedDays = [
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
        "SUNDAY",
      ];
      const weekly = {};
      for (const d of orderedDays) {
        const dayRows = rows.filter((r) => (r.day_of_week || "").toUpperCase() === d);
        weekly[d] = groupByMeal(dayRows);
      }

      return res.json({ weekly, items: rows });
    } catch (err) {
      console.error("GET /api/menu/weekly error:", err);
      return res.status(500).json({ message: "Failed to fetch weekly menu." });
    }
  });

  // POST /api/menu/items (Admin only)
  router.post("/items", verifyToken, requireAdmin, async (req, res) => {
    try {
      const dayOfWeek = (req.body?.day_of_week || "").toString().trim().toUpperCase();
      const mealType = (req.body?.meal_type || "").toString().trim().toUpperCase();
      const itemName = (req.body?.item_name || "").toString().trim();
      const description = (req.body?.description || "").toString().trim();
      const isAvailable = req.body?.is_available ?? true;

      if (!itemName || !VALID_MEALS.includes(mealType)) {
        return res.status(400).json({ message: "Valid meal_type and item_name are required." });
      }

      const targetDay = dayOfWeek || getTodayDayName();

      const { rows } = await pool.query(
        `INSERT INTO menu_items (day_of_week, meal_type, item_name, description, is_available)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, day_of_week, meal_type, item_name, description, is_available`,
        [targetDay, mealType, itemName, description, Boolean(isAvailable)]
      );

      return res.status(201).json({ item: rows[0] });
    } catch (err) {
      console.error("POST /api/menu/items error:", err);
      return res.status(500).json({ message: "Failed to add menu item." });
    }
  });

  // PATCH /api/menu/items/:id (Admin only)
  router.patch("/items/:id", verifyToken, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { rows: existingRows } = await pool.query(
        `SELECT * FROM menu_items WHERE id = $1 LIMIT 1`,
        [id]
      );
      const current = existingRows[0];
      if (!current) {
        return res.status(404).json({ message: "Menu item not found." });
      }

      const itemName =
        req.body?.item_name !== undefined ? req.body.item_name.trim() : current.item_name;
      const description =
        req.body?.description !== undefined ? req.body.description.trim() : current.description;
      const mealType =
        req.body?.meal_type !== undefined
          ? req.body.meal_type.trim().toUpperCase()
          : current.meal_type;
      const dayOfWeek =
        req.body?.day_of_week !== undefined
          ? req.body.day_of_week.trim().toUpperCase()
          : current.day_of_week;
      const isAvailable =
        req.body?.is_available !== undefined
          ? Boolean(req.body.is_available)
          : current.is_available;

      const { rows } = await pool.query(
        `UPDATE menu_items
         SET day_of_week = $1,
             meal_type = $2,
             item_name = $3,
             description = $4,
             is_available = $5,
             updated_at = NOW()
         WHERE id = $6
         RETURNING id, day_of_week, meal_type, item_name, description, is_available`,
        [dayOfWeek, mealType, itemName, description, isAvailable, id]
      );

      return res.json({ item: rows[0] });
    } catch (err) {
      console.error("PATCH /api/menu/items/:id error:", err);
      return res.status(500).json({ message: "Failed to update menu item." });
    }
  });

  // DELETE /api/menu/items/:id (Admin only)
  router.delete("/items/:id", verifyToken, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { rowCount } = await pool.query(`DELETE FROM menu_items WHERE id = $1`, [id]);
      if (rowCount === 0) {
        return res.status(404).json({ message: "Menu item not found." });
      }
      return res.json({ message: "Menu item deleted." });
    } catch (err) {
      console.error("DELETE /api/menu/items/:id error:", err);
      return res.status(500).json({ message: "Failed to delete menu item." });
    }
  });

  return router;
}