"use client";

import React, { useState, useEffect, ReactNode } from 'react';
import { AuthProviderClient, useAuth as useAuthClient } from './auth-provider-client';

interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  // Mark as mounted on client side
  useEffect(() => {
    setMounted(true);
  }, []);

  // Only render children when mounted (client-side)
  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <AuthProviderClient>
      {children}
    </AuthProviderClient>
  );
}

export function useAuth(): AuthContextType {
  return useAuthClient();
}
