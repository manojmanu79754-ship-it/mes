import { NavLink } from "react-router-dom";
import { Home, UtensilsCrossed, User } from "lucide-react";

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Primary Navigation">
      <NavLink
        to="/"
        end
        className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
      >
        <Home size={20} />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/menu"
        className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
      >
        <UtensilsCrossed size={20} />
        <span>Menu</span>
      </NavLink>

      <NavLink
        to="/profile"
        className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
      >
        <User size={20} />
        <span>Profile</span>
      </NavLink>
    </nav>
  );
}