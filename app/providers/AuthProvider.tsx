// components/AuthProvider.tsx
"use client";

import { createContext, useContext, useState } from "react";

interface AuthContextType {
  user: string | null;
  setUser: (user: string | null) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const syncSession = async (isInitialLoad = false) => {
    try {
      const res = await fetch("/api/auth/session", { method: "POST" });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user); // Maintain/Hydrate live user info
      } else if (res.status === 401) {
        setUser(null);
      }
    } catch (err) {
      console.error("BFF Sync Failed:", err);
    } finally {
      if (isInitialLoad) setIsLoading(false);
    }
  };

  syncSession(true);

  return (
    <AuthContext.Provider value={{ user, setUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
