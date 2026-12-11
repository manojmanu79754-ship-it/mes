import { createContext, useContext, useState, useCallback } from "react";
import { loginWithUsn, logoutStudentRequest } from "../services/authService.js";
import {
  fetchStudentProfile,
  updateStudentPassword,
} from "../services/profileService.js";

const StudentAuthContext = createContext(null);
const TOKEN_KEY = "mess_student_session_token";

function normalizeStudent(raw, fallbackUsn = "", prev = null) {
  const source = raw?.student && typeof raw.student === "object" ? raw.student : raw;
  if (!source || typeof source !== "object") {
    return null;
  }

  return {
    name: source.name ?? source.full_name ?? prev?.name ?? "",
    usn: (source.usn ?? prev?.usn ?? fallbackUsn ?? "").toString().trim().toUpperCase(),
    email: source.email ?? prev?.email ?? "",
  };
}

export function StudentAuthProvider({ children }) {
  const [student, setStudent] = useState(null);
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || "");
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const isAuthenticated = Boolean(student || token);

  const login = useCallback(async ({ usn, password }) => {
    setIsAuthenticating(true);
    try {
      const result = await loginWithUsn({ usn, password });
      const receivedToken = result?.token || "";

      if (receivedToken) {
        sessionStorage.setItem(TOKEN_KEY, receivedToken);
        setToken(receivedToken);
      }

      const rawProfile =
        result?.student || (receivedToken ? await fetchStudentProfile(receivedToken) : null);

      const normalized = normalizeStudent(rawProfile, usn);
      if (!normalized || !normalized.usn) {
        throw new Error("Authentication response did not include student profile data.");
      }

      setStudent(normalized);
      return normalized;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const activeToken = token || sessionStorage.getItem(TOKEN_KEY) || "";
    if (!activeToken) {
      return null;
    }

    const profileData = await fetchStudentProfile(activeToken);
    if (!profileData) {
      return null;
    }

    let nextStudent = null;
    setStudent((prev) => {
      nextStudent = normalizeStudent(profileData, "", prev);
      return nextStudent ?? prev;
    });

    return nextStudent;
  }, [token]);

  const changePassword = useCallback(
    async ({ currentPassword, newPassword }) => {
      const activeToken = token || sessionStorage.getItem(TOKEN_KEY) || "";
      return updateStudentPassword({
        token: activeToken,
        currentPassword,
        newPassword,
      });
    },
    [token]
  );

  const logout = useCallback(async () => {
    const activeToken = token || sessionStorage.getItem(TOKEN_KEY) || "";
    try {
      if (activeToken) {
        await logoutStudentRequest(activeToken);
      }
    } finally {
      sessionStorage.removeItem(TOKEN_KEY);
      setToken("");
      setStudent(null);
    }
  }, [token]);

  return (
    <StudentAuthContext.Provider
      value={{
        student,
        token,
        isAuthenticated,
        isAuthenticating,
        login,
        logout,
        refreshProfile,
        changePassword,
      }}
    >
      {children}
    </StudentAuthContext.Provider>
  );
}

export function useStudentAuth() {
  const context = useContext(StudentAuthContext);
  if (!context) {
    throw new Error("useStudentAuth must be used inside a StudentAuthProvider");
  }
  return context;
}
