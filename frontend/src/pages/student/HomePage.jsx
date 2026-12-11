import { useState } from "react";
import MealSection from "../../components/MealSection.jsx";

export default function HomePage() {
  const [meals] = useState({
    breakfast: [],
    lunch: [],
    evening_snacks: [],
  });

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <main className="page-container">
      <header className="brand-header">
        <div>
          <h1 className="brand-title">College Mess</h1>
          <p className="brand-subtitle">Welcome! Check today&apos;s meal availability.</p>
        </div>
        <span className="date-badge">{todayFormatted}</span>
      </header>

      <h2 className="section-heading">Today&apos;s Menu</h2>

      <MealSection title="Breakfast" items={meals.breakfast} />
      <MealSection title="Lunch" items={meals.lunch} />
      <MealSection title="Evening Snacks" items={meals.evening_snacks} />
    </main>
  );
}
