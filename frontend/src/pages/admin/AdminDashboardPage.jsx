import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import {
  fetchWeeklyMenuRequest,
  createMenuItemRequest,
  updateMenuItemRequest,
  deleteMenuItemRequest,
} from "../../services/adminService.js";

const DAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

const MEALS = ["BREAKFAST", "LUNCH", "SNACKS", "DINNER"];

export default function AdminDashboardPage() {
  const { admin, adminToken, logoutAdmin } = useAdminAuth();
  const navigate = useNavigate();

  const [selectedDay, setSelectedDay] = useState("WEDNESDAY");
  const [mealType, setMealType] = useState("BREAKFAST");
  const [itemName, setItemName] = useState("");
  const [description, setDescription] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const data = await fetchWeeklyMenuRequest();
      setItems(data);
    } catch (err) {
      setErrorMessage(err.message || "Could not fetch menu items.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!itemName.trim()) return;

    setSubmitting(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      await createMenuItemRequest(adminToken, {
        day_of_week: selectedDay,
        meal_type: mealType,
        item_name: itemName.trim(),
        description: description.trim(),
        is_available: true,
      });
      setItemName("");
      setDescription("");
      setStatusMessage(`Added item to ${selectedDay} (${mealType}).`);
      await loadMenu();
    } catch (err) {
      setErrorMessage(err.message || "Failed to add item.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAvailability = async (item) => {
    setErrorMessage("");
    setStatusMessage("");
    try {
      await updateMenuItemRequest(adminToken, item.id, {
        is_available: !item.is_available,
      });
      await loadMenu();
    } catch (err) {
      setErrorMessage(err.message || "Failed to update availability.");
    }
  };

  const handleDeleteItem = async (id) => {
    setErrorMessage("");
    setStatusMessage("");
    try {
      await deleteMenuItemRequest(adminToken, id);
      setStatusMessage("Item removed.");
      await loadMenu();
    } catch (err) {
      setErrorMessage(err.message || "Failed to delete item.");
    }
  };

  const handleLogout = () => {
    logoutAdmin();
    navigate("/admin/login", { replace: true });
  };

  const filteredByDay = items.filter(
    (item) => (item.day_of_week || "").toUpperCase() === selectedDay
  );

  return (
    <div style={{ maxWidth: 840, margin: "0 auto", padding: "1.5rem" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.5rem",
          gap: "1rem",
        }}
      >
        <div>
          <h2 style={{ margin: 0 }}>Mess Admin Dashboard</h2>
          <p style={{ margin: "0.25rem 0 0", opacity: 0.75 }}>
            Signed in as {admin?.name || admin?.email || "Admin"}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          style={{
            padding: "0.55rem 1rem",
            borderRadius: 8,
            border: "1px solid #cbd5e1",
            backgroundColor: "#ffffff",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </header>

      {statusMessage && (
        <div
          style={{
            padding: "0.75rem 1rem",
            marginBottom: "1rem",
            borderRadius: 8,
            backgroundColor: "#dcfce7",
            color: "#166534",
          }}
        >
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div
          style={{
            padding: "0.75rem 1rem",
            marginBottom: "1rem",
            borderRadius: 8,
            backgroundColor: "#fee2e2",
            color: "#991b1b",
          }}
        >
          {errorMessage}
        </div>
      )}

      <div
        style={{
          display: "flex",
          gap: "0.45rem",
          flexWrap: "wrap",
          marginBottom: "1.25rem",
        }}
      >
        {DAYS.map((day) => {
          const active = selectedDay === day;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              style={{
                padding: "0.5rem 0.85rem",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                backgroundColor: active ? "#ea580c" : "#ffffff",
                color: active ? "#ffffff" : "#111827",
                fontWeight: active ? 600 : 400,
                cursor: "pointer",
              }}
            >
              {day.slice(0, 3)}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleAddItem}
        style={{
          display: "grid",
          gridTemplateColumns: "140px 1.4fr 1.4fr auto",
          gap: "0.6rem",
          marginBottom: "1.75rem",
        }}
      >
        <select
          value={mealType}
          onChange={(e) => setMealType(e.target.value)}
          style={{
            padding: "0.6rem",
            borderRadius: 8,
            border: "1px solid #cbd5e1",
          }}
        >
          {MEALS.map((meal) => (
            <option key={meal} value={meal}>
              {meal}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={itemName}
          onChange={(e) => setItemName(e.target.value)}
          placeholder="Dish name (e.g., Idli Vada)"
          required
          style={{
            padding: "0.6rem 0.75rem",
            borderRadius: 8,
            border: "1px solid #cbd5e1",
          }}
        />

        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional note (e.g., Sambar & chutney)"
          style={{
            padding: "0.6rem 0.75rem",
            borderRadius: 8,
            border: "1px solid #cbd5e1",
          }}
        />

        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: "0.6rem 1rem",
            borderRadius: 8,
            border: "none",
            backgroundColor: "#ea580c",
            color: "#ffffff",
            fontWeight: 600,
            cursor: submitting ? "not-allowed" : "pointer",
          }}
        >
          {submitting ? "Adding..." : "Add Item"}
        </button>
      </form>

      {loading ? (
        <p>Loading menu items...</p>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {MEALS.map((meal) => {
            const mealItems = filteredByDay.filter(
              (item) => (item.meal_type || "").toUpperCase() === meal
            );

            return (
              <section
                key={meal}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 10,
                  padding: "1rem",
                  backgroundColor: "#ffffff",
                }}
              >
                <h3 style={{ margin: "0 0 0.65rem", fontSize: "1rem" }}>{meal}</h3>

                {mealItems.length === 0 ? (
                  <p style={{ margin: 0, opacity: 0.6, fontSize: "0.9rem" }}>
                    No items added for {meal.toLowerCase()} on {selectedDay}.
                  </p>
                ) : (
                  <ul
                    style={{
                      listStyle: "none",
                      padding: 0,
                      margin: 0,
                      display: "grid",
                      gap: "0.55rem",
                    }}
                  >
                    {mealItems.map((entry) => (
                      <li
                        key={entry.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "0.75rem",
                          paddingTop: "0.45rem",
                          borderTop: "1px solid #f1f5f9",
                        }}
                      >
                        <div>
                          <strong>{entry.item_name}</strong>
                          {entry.description ? ` — ${entry.description}` : ""}{" "}
                          <span style={{ fontSize: "0.82rem", opacity: 0.7 }}>
                            [{entry.is_available ? "Available" : "Unavailable"}]
                          </span>
                        </div>

                        <div style={{ display: "flex", gap: "0.45rem" }}>
                          <button
                            type="button"
                            onClick={() => handleToggleAvailability(entry)}
                            style={{
                              padding: "0.35rem 0.65rem",
                              borderRadius: 6,
                              border: "1px solid #cbd5e1",
                              backgroundColor: "#f8fafc",
                              cursor: "pointer",
                            }}
                          >
                            Toggle
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(entry.id)}
                            style={{
                              padding: "0.35rem 0.65rem",
                              borderRadius: 6,
                              border: "1px solid #fecaca",
                              backgroundColor: "#fef2f2",
                              color: "#b91c1c",
                              cursor: "pointer",
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
