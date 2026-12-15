"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import api from "@/lib/api";

// Create a shared context so any page can access the logged-in user
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if the user is already logged in when the app loads
  useEffect(() => {
    let active = true;

    async function loadCurrentUser() {
      try {
        const res = await api.get("/api/auth/me");
        if (active && res.data?.data?.user) {
          setUser(res.data.data.user);
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCurrentUser();

    return () => {
      active = false;
    };
  }, []);

  // Log in with email and password
  async function login(email, password) {
    const res = await api.post("/api/auth/login", { email, password });
    if (res.data?.data?.user) {
      setUser(res.data.data.user);
    }
  }

  // Create a new user account
  async function register(formData) {
    const res = await api.post("/api/auth/register", formData);
    if (res.data?.data?.user) {
      setUser(res.data.data.user);
    }
  }

  // Log out and clear the HTTP-only cookie on the backend
  async function logout() {
    try {
      await api.post("/api/auth/logout");
    } catch (err) {
      console.warn("Logout warning:", err);
    } finally {
      setUser(null);
    }
  }

  // Refresh user profile data from the server
  async function refreshUser() {
    try {
      const res = await api.get("/api/auth/me");
      if (res.data?.data?.user) {
        setUser(res.data.data.user);
      }
    } catch {
      setUser(null);
    }
  }

  // Update local user state immediately
  function updateUserLocal(updatedFields) {
    setUser((prev) => (prev ? { ...prev, ...updatedFields } : null));
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        updateUserLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Easy custom hook to read auth state in any component
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
