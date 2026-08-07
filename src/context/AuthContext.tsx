import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Role, User } from '@/types';
import { logActivity } from '@/lib/store';

interface AuthContextValue {
  user: User | null;
  login: (role: Role, email: string) => User;
  logout: () => void;
  isAuthed: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const AUTH_KEY = 'lp_auth_user_v1';

const PRESETS: Record<Role, { name: string; email: string; hospital?: string }> = {
  admin: { name: 'System Administrator', email: 'admin@lifeprint.ai' },
  doctor: { name: 'Dr. Priya Nair', email: 'priya.nair@lifeprint.ai', hospital: 'City General Hospital' },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (raw) setUser(JSON.parse(raw) as User);
    } catch {
      /* ignore */
    }
  }, []);

  const login = useCallback((role: Role, email: string): User => {
    const preset = PRESETS[role];
    const u: User = {
      id: role === 'admin' ? 'usr_admin' : 'usr_doctor',
      name: preset.name,
      email: email || preset.email,
      role,
      hospital: preset.hospital,
    };
    setUser(u);
    localStorage.setItem(AUTH_KEY, JSON.stringify(u));
    logActivity({ type: 'login', message: `${role === 'admin' ? 'Admin' : 'Doctor'} signed in`, actor: u.email });
    return u;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(AUTH_KEY);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, login, logout, isAuthed: !!user }),
    [user, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
