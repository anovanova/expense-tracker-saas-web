// components/AuthProvider.tsx
"use client";

import { createContext, useContext, useState } from "react";

interface AuthContextType {
  user: string | null;
  setUser: (user: string | null) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

export function AuthProvider({
  children,
  initialUserId,
}: {
  children: React.ReactNode;
  initialUserId: string | null;
}) {
  const [user, setUser] = useState<string | null>(initialUserId);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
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
