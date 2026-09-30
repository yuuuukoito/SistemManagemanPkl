'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { ToastNotification, ToastType } from '@/components/common/ToastNotification';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

interface ToastContextType {
  showToast: (type: ToastType, message: string, duration?: number) => void;
  success: (message: string, duration?: number) => void;
  error: (message: string, duration?: number) => void;
  warning: (message: string, duration?: number) => void;
  info: (message: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeToast, setActiveToast] = useState<ToastItem | null>(null);

  const showToast = useCallback((type: ToastType, message: string, duration = 2500) => {
    setActiveToast({
      id: Math.random().toString(),
      type,
      message,
      duration,
    });
  }, []);

  const success = useCallback((message: string, duration = 2500) => {
    showToast('success', message, duration);
  }, [showToast]);

  const error = useCallback((message: string, duration = 2500) => {
    showToast('error', message, duration);
  }, [showToast]);

  const warning = useCallback((message: string, duration = 2500) => {
    showToast('warning', message, duration);
  }, [showToast]);

  const info = useCallback((message: string, duration = 2500) => {
    showToast('info', message, duration);
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, success, error, warning, info }}>
      {children}
      {activeToast && (
        <ToastNotification
          key={activeToast.id}
          type={activeToast.type}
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
