"use client";
import { useQueryClient } from "@tanstack/react-query";
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { trpc } from '@/utils/trpc';

interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  handleLogout: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderClientProps {
  children: ReactNode;
}

export function AuthProviderClient({ children }: AuthProviderClientProps) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const getCurrentUserQuery = trpc.auth.getCurrentUser.useQuery(
    { token: token || '' },
    {
      enabled: !!token,
    }
  );

  // Handle query results
  useEffect(() => {
    if (getCurrentUserQuery.data) {
      setUser(getCurrentUserQuery.data);
    }
  }, [getCurrentUserQuery.data]);

  useEffect(() => {
    if (getCurrentUserQuery.error) {
      // If token is invalid, clear it
      setToken(null);
      setUser(null);
    }
  }, [getCurrentUserQuery.error]);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const saveAuthState = (newToken: string, newUser: User) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const clearAuthState = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const loginMutation = trpc.auth.login.useMutation();
  const registerMutation = trpc.auth.register.useMutation();
  const logoutMutation = trpc.auth.logout.useMutation();
  const refreshTokenMutation = trpc.auth.refreshToken.useMutation();

  const login = async (email: string, password: string) => {
    const data = await loginMutation.mutateAsync({ email, password });
    saveAuthState(data.token, data.user as User);
  };

  const register = async (email: string, password: string, name: string) => {
    const data = await registerMutation.mutateAsync({ email, password, name });
    saveAuthState(data.token, data.user as User);
  };

  const handleLogout = useCallback(async () => {
    if (token) {
      try {
        await logoutMutation.mutateAsync({ token });
      } catch (error) {
        // Log error but proceed with client-side logout
        console.error("Server logout failed, clearing client state regardless:", error);
      }
    }
    // Perform client-side state clearing
    clearAuthState();
    // Invalidate all queries to remove cached data from previous user
    queryClient.clear();
    // Force a full page reload to the root to ensure a clean state
    window.location.href = '/';
  }, [token, logoutMutation, queryClient]);

  const refreshToken = useCallback(async () => {
    if (!token) {
      return;
    }
    const data = await refreshTokenMutation.mutateAsync({ token });
    if (data.token) {
      // We don't need to fetch user data here as the getCurrentUserQuery will automatically
      // run with the new token and update the user state
      setToken(data.token);
    } else {
      handleLogout();
    }
  }, [token, refreshTokenMutation, handleLogout]);

  useEffect(() => {
    const interval = setInterval(refreshToken, 1000 * 60 * 5); // Refresh token every 5 minutes
    return () => clearInterval(interval);
  }, [token, refreshToken]);

  const value: AuthContextType = {
    user,
    token,
    login,
    register,
    handleLogout,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
