import React, { createContext, useContext, useEffect, useState } from "react";
import {
  fetchCurrentUser,
  loginRequest,
  logoutRequest,
  signupRequest,
} from "../services/authService";
import { setStoredToken } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let mounted = true;
    const initAuth = async () => {
      try {
        const data = await fetchCurrentUser();
        if (mounted && data.user) {
          setUser(data.user);
        }
      } catch {
        setStoredToken(null);
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    initAuth();
    return () => {
      mounted = false;
    };
  }, []);

  const login = async (email, password) => {
    const data = await loginRequest({ email, password });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const signup = async (name, email, password, role = "member") => {
    const data = await signupRequest({ name, email, password, role });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } catch {
      // ignore network error on logout
    } finally {
      setStoredToken(null);
      setUser(null);
      setSearchQuery("");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
        searchQuery,
        setSearchQuery,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
