import { useEffect, useState } from "react";
import MealSection from "../../components/MealSection.jsx";
import { fetchWeeklyMenuRequest } from "../../services/adminService.js";

const DAYS = [
  { key: "monday", label: "Mon" },
  { key: "tuesday", label: "Tue" },
  { key: "wednesday", label: "Wed" },
  { key: "thursday", label: "Thu" },
  { key: "friday", label: "Fri" },
  { key: "saturday", label: "Sat" },
  { key: "sunday", label: "Sun" },
];

function getInitialDayKey() {
  const dayName = new Date()
    .toLocaleDateString("en-US", { weekday: "long" })
    .toLowerCase();
  return DAYS.some((d) => d.key === dayName) ? dayName : "monday";
}

export default function WeeklyMenuPage() {
  const [selectedDay, setSelectedDay] = useState(getInitialDayKey);
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadWeekly() {
      setLoading(true);
      setError("");
      try {
        const items = await fetchWeeklyMenuRequest();
        if (active) {
          setAllItems(Array.isArray(items) ? items : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load weekly menu.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadWeekly();
    return () => {
      active = false;
    };
  }, []);

  const dayItems = allItems.filter(
    (item) => (item.day_of_week || "").toLowerCase() === selectedDay
  );

  const dayMeals = {
    breakfast: dayItems.filter(
      (item) => (item.meal_type || "").toUpperCase() === "BREAKFAST"
    ),
    lunch: dayItems.filter(
      (item) => (item.meal_type || "").toUpperCase() === "LUNCH"
    ),
    evening_snacks: dayItems.filter(
      (item) => (item.meal_type || "").toUpperCase() === "SNACKS"
    ),
    dinner: dayItems.filter(
      (item) => (item.meal_type || "").toUpperCase() === "DINNER"
    ),
  };

  return (
    <main className="page-container">
      <h1 className="section-heading" style={{ marginTop: 0 }}>
        Weekly Menu
      </h1>

      <div className="day-selector" role="tablist" aria-label="Days of the week">
        {DAYS.map((day) => (
          <button
            key={day.key}
            type="button"
            role="tab"
            aria-selected={selectedDay === day.key}
            onClick={() => setSelectedDay(day.key)}
            className={`day-pill ${selectedDay === day.key ? "active" : ""}`}
          >
            {day.label}
          </button>
        ))}
      </div>

      {error && <p className="error-text">{error}</p>}
      {loading && <p className="loading-text">Loading weekly menu...</p>}

      <MealSection title="Breakfast" items={dayMeals.breakfast} />
      <MealSection title="Lunch" items={dayMeals.lunch} />
      <MealSection title="Evening Snacks" items={dayMeals.evening_snacks} />
      {dayMeals.dinner.length > 0 && (
        <MealSection title="Dinner" items={dayMeals.dinner} />
      )}
    </main>
  );
}
