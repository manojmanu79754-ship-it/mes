import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { StudentAuthProvider, useStudentAuth } from "./context/StudentAuthContext.jsx";
import ProtectedStudentRoute from "./components/ProtectedStudentRoute.jsx";
import LoginPage from "./pages/student/LoginPage.jsx";
import HomePage from "./pages/student/HomePage.jsx";
import WeeklyMenuPage from "./pages/student/WeeklyMenuPage.jsx";
import ProfilePage from "./pages/student/ProfilePage.jsx";
import BottomNav from "./components/BottomNav.jsx";

function AppLayout() {
  const { pathname } = useLocation();
  const { isAuthenticated } = useStudentAuth();

  const isAdminRoute = pathname.startsWith("/admin");
  const isLoginRoute = pathname === "/login";

  return (
    <div className="app-shell">
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
        />
        <Route
          path="/"
          element={
            <ProtectedStudentRoute>
              <HomePage />
            </ProtectedStudentRoute>
          }
        />
        <Route
          path="/menu"
          element={
            <ProtectedStudentRoute>
              <WeeklyMenuPage />
            </ProtectedStudentRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedStudentRoute>
              <ProfilePage />
            </ProtectedStudentRoute>
          }
        />
        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />}
        />
      </Routes>

      {!isAdminRoute && !isLoginRoute && isAuthenticated && <BottomNav />}
    </div>
  );
}

export default function App() {
  return (
    <StudentAuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </StudentAuthProvider>
  );
}