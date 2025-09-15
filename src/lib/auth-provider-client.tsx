"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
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
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

interface AuthProviderClientProps {
  children: ReactNode;
}

export function AuthProviderClient({ children }: AuthProviderClientProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // tRPC mutations
  const loginMutation = trpc.auth.login.useMutation();
  const registerMutation = trpc.auth.register.useMutation();
  const logoutMutation = trpc.auth.logout.useMutation();
  const refreshTokenMutation = trpc.auth.refreshToken.useMutation();
  const getCurrentUserQuery = trpc.auth.getCurrentUser.useQuery(
    { token: token || '' },
    {
      enabled: !!token,
      retry: false
    }
  );

  // Load auth state from localStorage on mount
  useEffect(() => {
    const loadAuthState = () => {
      try {
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const storedUser = localStorage.getItem(USER_KEY);

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error('Error loading auth state:', error);
        // Clear corrupted data
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      } finally {
        setIsLoading(false);
      }
    };

    loadAuthState();
  }, [setToken, setUser, setIsLoading]);

  // Validate token when it changes
  useEffect(() => {
    if (token && user) {
      // The getCurrentUserQuery will automatically validate the token
      if (getCurrentUserQuery.data === null && getCurrentUserQuery.isFetched) {
        // Token is invalid, clear auth state
        clearAuthState();
      }
    }
  }, [token, user, getCurrentUserQuery.data, getCurrentUserQuery.isFetched]);

  const saveAuthState = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    // Cached queries will naturally refetch on next mount or navigation
  };

  const clearAuthState = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };

  const login = async (email: string, password: string) => {
    const result = await loginMutation.mutateAsync({ email, password });
    saveAuthState(result.token, result.user);

    // Migrate anonymous sessions if any exist
    try {
      // Get anonymous ID directly via HTTP request since we can't use tRPC hooks here
      const anonResponse = await fetch('/api/trpc/auth.getAnonymousId', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (anonResponse.ok) {
        const anonData = await anonResponse.json();
        const anonId = anonData.result.data.anonId;

        if (anonId) {
          // Migrate sessions via direct HTTP request
          await fetch('/api/trpc/auth.migrateAnonymousSessions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${result.token}`,
            },
            body: JSON.stringify({
              anonId,
              token: result.token
            }),
          });
        }
      }
    } catch (error) {
      console.error('Failed to migrate anonymous sessions:', error);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    const result = await registerMutation.mutateAsync({ email, password, name });
    saveAuthState(result.token, result.user);

    // Migrate anonymous sessions if any exist
    try {
      // Get anonymous ID directly via HTTP request since we can't use tRPC hooks here
      const anonResponse = await fetch('/api/trpc/auth.getAnonymousId', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (anonResponse.ok) {
        const anonData = await anonResponse.json();
        const anonId = anonData.result.data.anonId;

        if (anonId) {
          // Migrate sessions via direct HTTP request
          await fetch('/api/trpc/auth.migrateAnonymousSessions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${result.token}`,
            },
            body: JSON.stringify({
              anonId,
              token: result.token
            }),
          });
        }
      }
    } catch (error) {
      console.error('Failed to migrate anonymous sessions:', error);
    }
  };

  const clearAllUserData = () => {
    // Clear auth state from localStorage
    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    
    // Clear all localStorage items (in case there are other user-specific items)
    try {
      localStorage.clear();
    } catch {}
    
    // Clear sessionStorage as well
    try {
      sessionStorage.clear();
    } catch {}
    
    // Best-effort: Ask browser to expire anon_id cookie (httpOnly cookie may be managed server-side)
    document.cookie = 'anon_id=; Max-Age=0; path=/; SameSite=Lax';
  };

  const handleLogout = async () => {
    try {
      if (token) {
        await logoutMutation.mutateAsync({ token });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearAllUserData();
      
      // Force refresh the entire application to reset all state
      window.location.href = '/';
    }
  };

  const refreshToken = async () => {
    if (!token) return;

    try {
      const result = await refreshTokenMutation.mutateAsync({ token });
      if (user) {
        saveAuthState(result.token, user);
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      handleLogout(); // Logout if refresh fails
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    isLoading,
    login,
    register,
    logout: handleLogout,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    // During SSR or if context is not available, return default values
    return {
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,
      login: async () => {},
      register: async () => {},
      logout: async () => {},
      refreshToken: async () => {},
    };
  }
  return context;
}
