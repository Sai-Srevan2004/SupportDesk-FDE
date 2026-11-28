
import {
  apiRequest,
  setAccessToken,
  clearAccessToken,
} from "./client.js";

// Register a new customer.
export function registerUser(userData) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

// Login and store the access token in memory.
export async function loginUser(credentials) {
  clearAccessToken();

  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

  setAccessToken(data.access_token);

  return data;
}

// Get the currently authenticated user.
export function getCurrentUser() {
  return apiRequest("/auth/me");
}

// Logout and clear the in-memory access token.
export async function logoutUser() {
  try {
    await apiRequest("/auth/logout", {
      method: "POST",
    });
  } finally {
    clearAccessToken();
  }
}
