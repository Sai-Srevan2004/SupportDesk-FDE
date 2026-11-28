
const API_BASE_URL = import.meta.env.VITE_API_URL;

let accessToken = null;
let refreshPromise = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function clearAccessToken() {
  accessToken = null;
}

// Refresh the access token using the HttpOnly cookie.
export async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const response = await fetch(
        `${API_BASE_URL}/auth/refresh`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        clearAccessToken();
        return false;
      }

      const data = await response.json();

      if (!data.access_token) {
        clearAccessToken();
        return false;
      }

      setAccessToken(data.access_token);
      return true;
    })();
  }

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}


async function sendRequest(path, options = {}) {
  const headers = {
    ...(options.body
      ? { "Content-Type": "application/json" }
      : {}),
    ...options.headers,
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });
}


export async function apiRequest(path, options = {}) {
  let response = await sendRequest(path, options);

  const isAuthEndpoint = path.startsWith("/auth/");

  if (response.status === 401 && !isAuthEndpoint) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      response = await sendRequest(path, options);
    } else {
      clearAccessToken();
    }
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.detail || "Something went wrong");
  }

  return data;
}
