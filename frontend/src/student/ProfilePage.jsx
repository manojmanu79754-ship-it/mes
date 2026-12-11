import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  KeyRound,
  Eye,
  EyeOff,
  LogOut,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useStudentAuth } from "../../context/StudentAuthContext.jsx";

export default function ProfilePage() {
  const { student, refreshProfile, changePassword, logout } = useStudentAuth();
  const navigate = useNavigate();

  const [profileError, setProfileError] = useState("");
  const [isPasswordFormOpen, setIsPasswordFormOpen] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null); // { type: 'success' | 'error', text: string }

  useEffect(() => {
    let active = true;
    refreshProfile().catch((err) => {
      if (active) {
        setProfileError(err?.message || "Unable to refresh profile details.");
      }
    });
    return () => {
      active = false;
    };
  }, [refreshProfile]);

  const handleTogglePasswordSection = () => {
    setStatusBanner(null);
    setIsPasswordFormOpen((prev) => !prev);
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setStatusBanner(null);

    if (!currentPassword) {
      setStatusBanner({
        type: "error",
        text: "Please enter your current password.",
      });
      return;
    }

    if (!newPassword || newPassword.length < 8) {
      setStatusBanner({
        type: "error",
        text: "New password must be at least 8 characters long.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setStatusBanner({
        type: "error",
        text: "New password and confirm password do not match.",
      });
      return;
    }

    if (newPassword === currentPassword) {
      setStatusBanner({
        type: "error",
        text: "New password must be different from your current password.",
      });
      return;
    }

    setIsSavingPassword(true);
    try {
      const res = await changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setIsPasswordFormOpen(false);
      setStatusBanner({
        type: "success",
        text: res?.message || "Password updated successfully.",
      });
    } catch (err) {
      setStatusBanner({
        type: "error",
        text: err?.message || "Failed to update password.",
      });
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <main className="page-container">
      <header className="brand-header">
        <div>
          <h1 className="section-heading" style={{ marginTop: 0, marginBottom: 2 }}>
            Student Profile
          </h1>
          <p className="brand-subtitle">Your mess account details</p>
        </div>
      </header>

      {profileError && (
        <div className="alert-banner alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{profileError}</span>
        </div>
      )}

      {statusBanner && (
        <div
          className={`alert-banner ${
            statusBanner.type === "success" ? "alert-success" : "alert-error"
          }`}
          role="status"
        >
          {statusBanner.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{statusBanner.text}</span>
        </div>
      )}

      <section className="profile-card" aria-label="Student Information">
        <div className="profile-row">
          <span className="profile-label">Student Name</span>
          <span className="profile-value">{student?.name || "—"}</span>
        </div>
        <div className="profile-row">
          <span className="profile-label">USN</span>
          <span className="profile-value">{student?.usn || "—"}</span>
        </div>
        <div className="profile-row">
          <span className="profile-label">Gmail</span>
          <span className="profile-value">{student?.email || "—"}</span>
        </div>
      </section>

      <section className="profile-card" aria-label="Security Settings">
        <button
          type="button"
          className="secondary-btn"
          onClick={handleTogglePasswordSection}
          aria-expanded={isPasswordFormOpen}
        >
          <KeyRound size={18} />
          <span>Update Password</span>
        </button>

        {isPasswordFormOpen && (
          <form onSubmit={handlePasswordSubmit} className="form-stack password-form" noValidate>
            <div className="form-group">
              <label htmlFor="current-password" className="form-label">
                Current Password
              </label>
              <div className="password-input-wrap">
                <input
                  id="current-password"
                  type={showCurrent ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  disabled={isSavingPassword}
                  className="form-input password-input"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowCurrent((prev) => !prev)}
                  aria-label={showCurrent ? "Hide current password" : "Show current password"}
                >
                  {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="new-password" className="form-label">
                New Password
              </label>
              <div className="password-input-wrap">
                <input
                  id="new-password"
                  type={showNew ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={isSavingPassword}
                  className="form-input password-input"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowNew((prev) => !prev)}
                  aria-label={showNew ? "Hide new password" : "Show new password"}
                >
                  {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="confirm-password" className="form-label">
                Confirm New Password
              </label>
              <div className="password-input-wrap">
                <input
                  id="confirm-password"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isSavingPassword}
                  className="form-input password-input"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="primary-btn"
              disabled={isSavingPassword}
            >
              {isSavingPassword ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}
      </section>

      <button type="button" className="logout-btn" onClick={handleLogout}>
        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </main>
  );
}