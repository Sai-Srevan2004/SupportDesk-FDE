
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  loginUser,
  getCurrentUser,
  logoutUser,
} from "../api/auth.js";

import {
  refreshAccessToken,
  clearAccessToken,
} from "../api/client.js";


const AuthContext = createContext(null);


// Provides authentication state to the application.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);


  // Restore the session when the application loads.
  useEffect(() => {
    async function loadUser() {
      try {
        // Ask the backend for a new access token using
        // the refresh token stored in the HttpOnly cookie.
        const refreshed = await refreshAccessToken();

        if (!refreshed) {
          return;
        }

        const currentUser = await getCurrentUser();
        setUser(currentUser);

      } catch (error) {
        clearAccessToken();

        try {
          await logoutUser();
        } catch {
          // The session may already be invalid.
        }

        setUser(null);

      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);


  // Login and retrieve the authenticated user's details.
  async function login(credentials) {
    await loginUser(credentials);

    try {
      const currentUser = await getCurrentUser();

      setUser(currentUser);
      return currentUser;

    } catch (error) {
      try {
        await logoutUser();
      } catch {
        clearAccessToken();
      }

      setUser(null);
      throw error;
    }
  }


  // Logout the current user.
  async function logout() {
    try {
      await logoutUser();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }


  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    logout,
  };


  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}


// Custom hook to access authentication state.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
