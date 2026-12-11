import { createContext, useContext, useState, type ReactNode } from 'react';
import { authStorage } from '../api/client';
import { authApi } from '../api/endpoints';
import type { AuthResponse, User } from '../types';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Provides the logged-in user to the whole app and keeps it in localStorage. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthResponse | null>(() => authStorage.load());

  const startSession = (result: AuthResponse) => {
    authStorage.save(result);
    setAuth(result);
  };

  const value: AuthContextValue = {
    user: auth?.user ?? null,
    isAdmin: auth?.user.role === 'admin',
    login: async (email, password) => startSession(await authApi.login(email, password)),
    register: async (name, email, password) => startSession(await authApi.register(name, email, password)),
    logout: () => {
      authStorage.clear();
      setAuth(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}