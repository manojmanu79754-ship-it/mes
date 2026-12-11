import { useState } from "react";
import MealSection from "../../components/MealSection.jsx";

const DAYS = [
  { key: "monday", label: "Mon" },
  { key: "tuesday", label: "Tue" },
  { key: "wednesday", label: "Wed" },
  { key: "thursday", label: "Thu" },
  { key: "friday", label: "Fri" },
  { key: "saturday", label: "Sat" },
  { key: "sunday", label: "Sun" },
];

export default function WeeklyMenuPage() {
  const [selectedDay, setSelectedDay] = useState("monday");
  const [dayMeals] = useState({
    breakfast: [],
    lunch: [],
    evening_snacks: [],
  });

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

      <MealSection title="Breakfast" items={dayMeals.breakfast} />
      <MealSection title="Lunch" items={dayMeals.lunch} />
      <MealSection title="Evening Snacks" items={dayMeals.evening_snacks} />
    </main>
  );
}
