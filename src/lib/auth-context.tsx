"use client";

import React, { ReactNode } from 'react';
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
  return (
    <AuthProviderClient>
      {children}
    </AuthProviderClient>
  );
}

export function useAuth(): AuthContextType {
  return useAuthClient();
}
