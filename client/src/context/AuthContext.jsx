// client/src/context/AuthContext.jsx
// PHASE 2: Provides logged-in user info to the app, with login/logout helpers.
// On load, restores the session from localStorage (and verifies it's still
// valid by calling /auth/me).

import { createContext, useContext, useState, useEffect } from "react";
import { getCurrentUser } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      const token = localStorage.getItem("bd_token");
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await getCurrentUser();
        setUser(res.data.user);
      } catch {
        // token invalid/expired — clear it
        localStorage.removeItem("bd_token");
        localStorage.removeItem("bd_user");
      } finally {
        setLoading(false);
      }
    }
    restoreSession();
  }, []);

  function login(userData, token) {
    localStorage.setItem("bd_token", token);
    localStorage.setItem("bd_user", JSON.stringify(userData));
    setUser(userData);
  }

  function logoutUser() {
    localStorage.removeItem("bd_token");
    localStorage.removeItem("bd_user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
