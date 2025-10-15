"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  name: string;
}

interface AuthContextType {
  user: User | null;
  isLoaded: boolean;
  login: (name: string, password?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const USER_STORAGE_KEY = 'plantdoc-user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to load user from localStorage", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const login = useCallback((name: string, password?: string) => {
    // NOTE: In a real app, you would validate the password against a backend service.
    // For this prototype, we'll just require a password to be entered.
    const newUser = { name };
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
      setUser(newUser);
      router.push('/');
    } catch (error) {
      console.error("Failed to save user to localStorage", error);
    }
  }, [router]);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
      router.push('/login');
    } catch (error) {
      console.error("Failed to remove user from localStorage", error);
    }
  }, [router]);

  const value = { user, isLoaded, login, logout };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
