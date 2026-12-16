const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function parseJsonSafe(res) {
  return res.json().catch(() => ({}));
}

export async function loginAdminRequest({ email, password }) {
  const res = await fetch(`${API_BASE_URL}/api/auth/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Unable to sign in to admin.");
  }
  return data;
}

export async function fetchTodayMenuRequest(day) {
  const query = day ? `?day=${encodeURIComponent(day)}` : "";
  const res = await fetch(`${API_BASE_URL}/api/menu/today${query}`);
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Failed to load today's menu.");
  }
  return data; // { day, items, meals: { BREAKFAST, LUNCH, SNACKS, DINNER } }
}

export async function fetchWeeklyMenuRequest() {
  const res = await fetch(`${API_BASE_URL}/api/menu/weekly`);
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Failed to load weekly menu.");
  }
  return data.items || [];
}

export async function createMenuItemRequest(token, payload) {
  const res = await fetch(`${API_BASE_URL}/api/menu/items`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Failed to create menu item.");
  }
  return data.item;
}

export async function updateMenuItemRequest(token, id, payload) {
  const res = await fetch(`${API_BASE_URL}/api/menu/items/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Failed to update menu item.");
  }
  return data.item;
}

export async function deleteMenuItemRequest(token, id) {
  const res = await fetch(`${API_BASE_URL}/api/menu/items/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Failed to delete menu item.");
  }
  return data;
}