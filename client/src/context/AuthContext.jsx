import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    const token = localStorage.getItem("myphr_token");
    if (!token) {
      setUser(null);
      setRole(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
      setRole(data.role);
    } catch {
      localStorage.removeItem("myphr_token");
      setUser(null);
      setRole(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async (credentials) => {
    const { data } = await api.post("/auth/login", credentials);
    localStorage.setItem("myphr_token", data.token);
    setUser(data.user);
    setRole(data.user.role);
    return data;
  };

  const registerPatient = async (payload) => {
    const { data } = await api.post("/register/patient", payload);
    if (data.token) {
      localStorage.setItem("myphr_token", data.token);
      setUser(data.user);
      setRole("patient");
    }
    return data;
  };

  const logout = async () => {
    try {
      await api.post("/logout");
    } catch {
      // Ignore network errors on logout
    }
    localStorage.removeItem("myphr_token");
    setUser(null);
    setRole(null);
  };

  const refreshUser = (nextUser) => {
    if (nextUser) setUser(nextUser);
    else checkSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        loading,
        isAuthenticated: Boolean(user && role),
        login,
        registerPatient,
        logout,
        refreshUser,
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
