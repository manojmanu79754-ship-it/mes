import { useEffect, useState } from "react";
import MealSection from "../../components/MealSection.jsx";
import { fetchTodayMenuRequest } from "../../services/adminService.js";

function mapMealsFromApi(mealsObj = {}) {
  return {
    breakfast: mealsObj.BREAKFAST || mealsObj.breakfast || [],
    lunch: mealsObj.LUNCH || mealsObj.lunch || [],
    evening_snacks: mealsObj.SNACKS || mealsObj.evening_snacks || [],
    dinner: mealsObj.DINNER || mealsObj.dinner || [],
  };
}

export default function HomePage() {
  const [meals, setMeals] = useState({
    breakfast: [],
    lunch: [],
    evening_snacks: [],
    dinner: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  useEffect(() => {
    let active = true;

    async function loadToday() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchTodayMenuRequest();
        if (active) {
          setMeals(mapMealsFromApi(data.meals));
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load today's menu.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadToday();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="page-container">
      <header className="brand-header">
        <div>
          <h1 className="brand-title">College Mess</h1>
          <p className="brand-subtitle">
            Welcome! Check today&apos;s meal availability.
          </p>
        </div>
        <span className="date-badge">{todayFormatted}</span>
      </header>

      <h2 className="section-heading">Today&apos;s Menu</h2>

      {error && <p className="error-text">{error}</p>}
      {loading && <p className="loading-text">Loading today&apos;s menu...</p>}

      <MealSection title="Breakfast" items={meals.breakfast} />
      <MealSection title="Lunch" items={meals.lunch} />
      <MealSection title="Evening Snacks" items={meals.evening_snacks} />
      {meals.dinner.length > 0 && (
        <MealSection title="Dinner" items={meals.dinner} />
      )}
    </main>
  );
}
