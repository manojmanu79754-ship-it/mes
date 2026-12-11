const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export async function loginWithUsn({ usn, password }) {
  const response = await fetch(`${API_BASE_URL}/api/auth/student/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({
      usn: usn.trim().toUpperCase(),
      password,
    }),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (data && (data.message || data.error)) ||
      (response.status === 401
        ? "Invalid USN or password."
        : "Unable to sign in right now. Please try again.");
    throw new Error(message);
  }

  return data;
}

export async function logoutStudentRequest(token) {
  try {
    await fetch(`${API_BASE_URL}/api/auth/student/logout`, {
      method: "POST",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: "include",
    });
  } catch {
    // Clearing local session state still proceeds even if network call is unavailable
  }
}
