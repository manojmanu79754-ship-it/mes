import { Utensils } from "lucide-react";

export default function MealSection({ title, items = [] }) {
  return (
    <section className="meal-block">
      <h3 className="meal-block-title">{title}</h3>

      {items.length === 0 ? (
        <div className="empty-card">
          <Utensils size={24} color="#777777" />
          <p className="empty-title">No {title} Items Available Yet</p>
          <p className="empty-text">
            Menu items for {title.toLowerCase()} have not been added yet.
          </p>
        </div>
      ) : (
        items.map((item) => {
          const isAvailable = Boolean(item.is_available);
          const displayName = item.name || item.item_name || "Untitled Dish";

          return (
            <article key={item.id} className="food-card">
              {item.image_url && (
                <img
                  src={item.image_url}
                  alt={displayName}
                  className="food-thumb"
                />
              )}
              <div className="food-info">
                <div className="food-name">{displayName}</div>
                {item.description && (
                  <p className="food-description">{item.description}</p>
                )}
                <span
                  className={`status-badge ${
                    isAvailable ? "status-available" : "status-unavailable"
                  }`}
                >
                  {isAvailable ? "Available" : "Unavailable"}
                </span>
              </div>
            </article>
          );
        })
      )}
    </section>
  );
}
