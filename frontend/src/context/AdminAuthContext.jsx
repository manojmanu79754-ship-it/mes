import { createContext, useContext, useState, useCallback } from "react";
import { loginAdminRequest } from "../services/adminService.js";

const AdminAuthContext = createContext(null);
const ADMIN_TOKEN_KEY = "mess_admin_session_token";
const ADMIN_USER_KEY = "mess_admin_user";

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(ADMIN_USER_KEY) || "null");
    } catch {
      return null;
    }
  });

  const [adminToken, setAdminToken] = useState(
    () => sessionStorage.getItem(ADMIN_TOKEN_KEY) || ""
  );
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const isAdminAuthenticated = Boolean(adminToken);

  const loginAdmin = useCallback(async ({ email, password }) => {
    setIsAuthenticating(true);
    try {
      const data = await loginAdminRequest({ email, password });
      sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      sessionStorage.setItem(ADMIN_USER_KEY, JSON.stringify(data.admin));
      setAdminToken(data.token);
      setAdmin(data.admin);
      return data.admin;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const logoutAdmin = useCallback(() => {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    sessionStorage.removeItem(ADMIN_USER_KEY);
    setAdminToken("");
    setAdmin(null);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        adminToken,
        isAdminAuthenticated,
        isAuthenticating,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }
  return ctx;
}