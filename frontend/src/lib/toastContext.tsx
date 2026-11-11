'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { ToastNotification, ToastType } from '@/components/common/ToastNotification';

interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastContextType {
  showToast: (type: ToastType, message: string, duration?: number, title?: string) => void;
  success: (message: string, duration?: number, title?: string) => void;
  error: (message: string, duration?: number, title?: string) => void;
  warning: (message: string, duration?: number, title?: string) => void;
  info: (message: string, duration?: number, title?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeToast, setActiveToast] = useState<ToastItem | null>(null);

  const showToast = useCallback((type: ToastType, message: string, duration = 3500, title?: string) => {
    setActiveToast({
      id: Math.random().toString(),
      type,
      title,
      message,
      duration,
    });
  }, []);

  const success = useCallback((message: string, duration = 3500, title?: string) => {
    showToast('success', message, duration, title);
  }, [showToast]);

  const error = useCallback((message: string, duration = 3500, title?: string) => {
    showToast('error', message, duration, title);
  }, [showToast]);

  const warning = useCallback((message: string, duration = 3500, title?: string) => {
    showToast('warning', message, duration, title);
  }, [showToast]);

  const info = useCallback((message: string, duration = 3500, title?: string) => {
    showToast('info', message, duration, title);
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, success, error, warning, info }}>
      {children}
      {activeToast && (
        <ToastNotification
          key={activeToast.id}
          type={activeToast.type}
          title={activeToast.title}
          message={activeToast.message}
          duration={activeToast.duration}
          onClose={() => setActiveToast(null)}
        />
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
