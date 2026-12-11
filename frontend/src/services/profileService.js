const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export async function fetchStudentProfile(token) {
  if (!token) return null;

  const response = await fetch(`${API_BASE_URL}/api/auth/student/profile`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 404) {
    return null;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || "Failed to load student profile.");
  }

  return data;
}

export async function updateStudentPassword({ token, currentPassword, newPassword }) {
  const response = await fetch(`${API_BASE_URL}/api/auth/student/password`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || "Failed to update password.");
  }

  return data;
}
