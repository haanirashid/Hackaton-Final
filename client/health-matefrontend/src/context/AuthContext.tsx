'use client';

import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { User } from '@/types';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const isAuthenticated = !!token && !!user;

  // Always call hooks in the same order
  useEffect(() => {
    const verifyAuth = async () => {
      const storedToken = localStorage.getItem('healthmate_token');
      const storedUser = localStorage.getItem('healthmate_user');

      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          // You might want to verify token with backend here
        } catch (error) {
          console.error('Error parsing stored user:', error);
          logout();
        }
      }
      setIsLoading(false);
    };

    verifyAuth();
  }, []); // Empty dependency array - runs once on mount

  const login = (newToken: string, newUser: User) => {
    console.log('🔐 Login called, setting auth state...');
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('healthmate_token', newToken);
    localStorage.setItem('healthmate_user', JSON.stringify(newUser));
    
    // Use setTimeout to avoid React batching issues
    setTimeout(() => {
      console.log('🔄 Redirecting to dashboard...');
      router.push('/dashboard');
    }, 0);
  };

  const logout = () => {
    console.log('🚪 Logout called, clearing auth state...');
    // Clear state first
    setToken(null);
    setUser(null);
    
    // Then clear storage
    localStorage.removeItem('healthmate_token');
    localStorage.removeItem('healthmate_user');
    
    // Use setTimeout to avoid React batching issues
    setTimeout(() => {
      console.log('🔄 Redirecting to login...');
      router.push('/login');
    }, 0);
  };

  // Make sure we always return the same hook structure
  const contextValue: AuthContextType = {
    user,
    token,
    isAuthenticated,
    login,
    logout,
    isLoading,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}