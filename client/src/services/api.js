const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.message || "Request failed.");
  }

  return payload;
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export function registerUser(body) {
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(body)
  });
}

export function loginUser(body) {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(body)
  });
}

export function fetchCurrentUser(token) {
  return request("/api/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
}

export function fetchLeaderboard() {
  return request("/api/leaderboard");
}

export function fetchRooms() {
  return request("/api/rooms");
}
