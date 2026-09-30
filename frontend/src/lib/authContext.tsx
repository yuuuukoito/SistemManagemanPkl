'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { api } from './api';

export type UserRole = 'SUPER_ADMIN' | 'ADMIN_PKL' | 'STUDENT' | 'TEACHER' | 'COMPANY_SUPERVISOR';

export interface User {
  id: number;
  name: string;
  email: string;
  username: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  studentProfile?: any;
  teacherProfile?: any;
  companySupervisorProfile?: any;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (identifier: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();
  const pathname = usePathname();

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.success && res.data) {
        setUser(res.data);
      } else {
        localStorage.removeItem('token');
        document.cookie = 'token=; path=/; max-age=0;';
        setToken(null);
        setUser(null);
      }
    } catch {
      localStorage.removeItem('token');
      document.cookie = 'token=; path=/; max-age=0;';
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      document.cookie = `token=${storedToken}; path=/; max-age=604800; SameSite=Lax`;
      setToken(storedToken);
      refreshUser();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (identifier: string, pass: string) => {
    try {
      const res = await api.post('/auth/login', { identifier: identifier.trim(), password: pass });
      if (res.success && res.data) {
        const { token: receivedToken, user: userData } = res.data;
        localStorage.setItem('token', receivedToken);
        document.cookie = `token=${receivedToken}; path=/; max-age=604800; SameSite=Lax`;
        setToken(receivedToken);
        setUser(userData);
        setLoading(false);

        // Determine target dashboard based on role
        let targetPath = '/login';
        if (userData.role === 'SUPER_ADMIN' || userData.role === 'ADMIN_PKL') {
          targetPath = '/admin/dashboard';
        } else if (userData.role === 'STUDENT') {
          targetPath = '/siswa/dashboard';
        } else if (userData.role === 'TEACHER') {
          targetPath = '/guru/dashboard';
        } else if (userData.role === 'COMPANY_SUPERVISOR') {
          targetPath = '/industri/dashboard';
        }

        // Navigate cleanly to the target dashboard
        window.location.href = targetPath;
        return { success: true, message: res.message };
      }
      return { success: false, message: res.message || 'NIS/Username atau kata sandi tidak cocok.' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Terjadi kesalahan saat menghubungi server.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    document.cookie = 'token=; path=/; max-age=0;';
    setToken(null);
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
