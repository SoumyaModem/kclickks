import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api("/api/auth/me")
      .then((u) => mounted && setUser(u))
      .catch(() => {})
      .finally(() => mounted && setLoading(false));
    return () => (mounted = false);
  }, []);

  const login = async (email, password) => {
    const u = await api("/api/auth/login", "POST", { email, password });
    setUser(u);
  };

  const register = async (email, password) => {
    const u = await api("/api/auth/register", "POST", { email, password });
    setUser(u);
  };

  const logout = async () => {
    await api("/api/auth/logout", "POST");
    setUser(null);
  };

  return (
    <AuthCtx.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}