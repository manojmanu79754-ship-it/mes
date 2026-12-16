import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";

export default function AdminLoginPage() {
  const { loginAdmin, isAuthenticating } = useAdminAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await loginAdmin({ email, password });
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "3.5rem auto", padding: "1.5rem" }}>
      <h2 style={{ marginBottom: "0.25rem" }}>Mess Admin Login</h2>
      <p style={{ opacity: 0.75, marginBottom: "1.25rem" }}>
        Sign in with your admin email or ID to manage mess menus.
      </p>

      {error && (
        <div
          role="alert"
          style={{
            padding: "0.75rem 1rem",
            marginBottom: "1rem",
            borderRadius: 8,
            backgroundColor: "#fee2e2",
            color: "#991b1b",
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1rem" }}>
        <label style={{ display: "grid", gap: "0.35rem" }}>
          <span>Email or Admin ID</span>
          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@college.edu"
            required
            style={{
              padding: "0.65rem 0.75rem",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
            }}
          />
        </label>

        <label style={{ display: "grid", gap: "0.35rem" }}>
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
            style={{
              padding: "0.65rem 0.75rem",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
            }}
          />
        </label>

        <button
          type="submit"
          disabled={isAuthenticating}
          style={{
            padding: "0.75rem 1rem",
            borderRadius: 8,
            border: "none",
            backgroundColor: "#ea580c",
            color: "#ffffff",
            fontWeight: 600,
            cursor: isAuthenticating ? "not-allowed" : "pointer",
          }}
        >
          {isAuthenticating ? "Signing in..." : "Login to Dashboard"}
        </button>
      </form>
    </div>
  );
}
