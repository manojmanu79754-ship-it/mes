import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, UtensilsCrossed, AlertCircle } from "lucide-react";
import { useStudentAuth } from "../../context/StudentAuthContext.jsx";

export default function LoginPage() {
  const { login, isAuthenticating } = useStudentAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [usn, setUsn] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const redirectTarget =
    location.state?.from && location.state.from !== "/login"
      ? location.state.from
      : "/";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    const trimmedUsn = usn.trim();
    if (!trimmedUsn) {
      setErrorMessage("Please enter your USN.");
      return;
    }
    if (!password) {
      setErrorMessage("Please enter your password.");
      return;
    }

    try {
      await login({ usn: trimmedUsn, password });
      setPassword("");
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setErrorMessage(err?.message || "Invalid USN or password.");
    }
  };

  return (
    <main className="page-container auth-page">
      <div className="auth-brand-box">
        <div className="brand-icon-badge" aria-hidden="true">
          <UtensilsCrossed size={24} color="#FFFFFF" />
        </div>
        <h1 className="brand-title">College Mess</h1>
        <p className="brand-subtitle">Welcome back! Sign in with your USN.</p>
      </div>

      <section className="auth-card" aria-label="Student Login">
        <h2 className="auth-heading">Student Login</h2>

        {errorMessage && (
          <div className="alert-banner alert-error" role="alert">
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack" noValidate>
          <div className="form-group">
            <label htmlFor="student-usn" className="form-label">
              USN
            </label>
            <input
              id="student-usn"
              name="usn"
              type="text"
              autoComplete="username"
              placeholder="Enter your USN"
              value={usn}
              onChange={(e) => setUsn(e.target.value)}
              disabled={isAuthenticating}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="student-password" className="form-label">
              Password
            </label>
            <div className="password-input-wrap">
              <input
                id="student-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isAuthenticating}
                className="form-input password-input"
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                disabled={isAuthenticating}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="primary-btn"
            disabled={isAuthenticating}
          >
            {isAuthenticating ? "Signing In..." : "Login"}
          </button>
        </form>
      </section>
    </main>
  );
}
