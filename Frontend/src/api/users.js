
import { apiRequest } from "./client.js";

export function getUsers(role = "") {
  const query = role
    ? `?role=${encodeURIComponent(role)}`
    : "";

  return apiRequest(`/api/users${query}`);
}

export function updateUserStatus(userId, isActive) {
  return apiRequest(`/api/users/${userId}/status`, {
    method: "PATCH",
    body: JSON.stringify({
      is_active: isActive,
    }),
  });
}

export function updateUserRole(userId, role) {
  return apiRequest(`/api/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({
      role,
    }),
  });
}
