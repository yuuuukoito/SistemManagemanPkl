'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps {
  type?: ToastType;
  title?: string;
  message: string;
  duration?: number; // duration in ms, default 3500ms
  onClose: () => void;
}

export const ToastNotification: React.FC<ToastProps> = ({
  type = 'success',
  title,
  message,
  duration = 3500,
  onClose,
}) => {
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const [translateY, setTranslateY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isDismissing, setIsDismissing] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const remainingTimeRef = useRef<number>(duration);

  // Auto-dismiss countdown timer with pause on hover
  useEffect(() => {
    if (isPaused) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    startTimeRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      triggerDismiss();
    }, remainingTimeRef.current);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPaused, remainingTimeRef.current]);

  const handleMouseEnter = () => {
    setIsPaused(true);
    const elapsed = Date.now() - startTimeRef.current;
    remainingTimeRef.current = Math.max(500, remainingTimeRef.current - elapsed);
  };

  const handleMouseLeave = () => {
    setIsPaused(false);
  };

  // Keyboard shortcut: Esc to dismiss
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        triggerDismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const triggerDismiss = () => {
    setIsDismissing(true);
    setTimeout(() => {
      onClose();
    }, 180);
  };

  // Touch handlers for mobile swipe-up-to-dismiss (feels like native phone notification)
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    setTouchStartY(e.touches[0].clientY);
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartY === null) return;
    const currentY = e.touches[0].clientY;
    const diffY = currentY - touchStartY;
    // Allow swiping up freely, add resistance if swiped down
    if (diffY < 0) {
      setTranslateY(diffY);
    } else {
      setTranslateY(diffY * 0.25);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    if (translateY < -30) {
      triggerDismiss();
    } else {
      setTranslateY(0);
      setIsPaused(false);
    }
    setTouchStartY(null);
  };

  // Clean icons & color accents per type
  const typeConfig = {
    success: {
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />,
      iconBg: 'bg-emerald-50 border-emerald-200/70',
      badgeDot: 'bg-emerald-500',
      defaultTitle: 'Berhasil',
    },
    error: {
      icon: <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />,
      iconBg: 'bg-rose-50 border-rose-200/70',
      badgeDot: 'bg-rose-500',
      defaultTitle: 'Peringatan',
    },
    warning: {
      icon: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />,
      iconBg: 'bg-amber-50 border-amber-200/70',
      badgeDot: 'bg-amber-500',
      defaultTitle: 'Perhatian',
    },
    info: {
      icon: <Info className="w-4 h-4 text-sky-600 shrink-0" />,
      iconBg: 'bg-sky-50 border-sky-200/70',
      badgeDot: 'bg-sky-500',
      defaultTitle: 'Pemberitahuan',
    },
  }[type];

  // Resolve display title and message cleanly
  let displayTitle = title;
  let displayMessage = message;

  if (!displayTitle) {
    const cleanMsg = (message || '').replace(/^[🔔✅⚠️❌ℹ️]\s*/, '').trim();
    const colonIdx = cleanMsg.indexOf(': ');
    if (colonIdx > 0 && colonIdx < 35 && !cleanMsg.includes('\n')) {
      displayTitle = cleanMsg.slice(0, colonIdx).trim();
      displayMessage = cleanMsg.slice(colonIdx + 2).trim();
    } else {
      displayTitle = typeConfig.defaultTitle;
      displayMessage = cleanMsg;
    }
  } else {
    displayMessage = (message || '').replace(/^[🔔✅⚠️❌ℹ️]\s*/, '').trim();
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        transform: isDismissing
          ? 'translateY(-24px) scale(0.96)'
          : isDragging
          ? `translateY(${translateY}px)`
          : 'translateY(0)',
        transition: isDragging
          ? 'none'
          : 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.22s ease',
        opacity: isDismissing ? 0 : 1,
      }}
      className="fixed z-[99999] pointer-events-auto select-none top-3 left-3 right-3 max-w-sm mx-auto sm:left-auto sm:right-5 sm:top-5 sm:w-[380px] bg-white/95 dark:bg-[#111e1c]/95 backdrop-blur-md rounded-2xl border border-slate-200/90 dark:border-teal-900/50 shadow-xl shadow-slate-900/10 p-3 sm:p-3.5 transition-all duration-200 cursor-default animate-in fade-in slide-in-from-top-3"
    >
      {/* App Header (Standard Mobile / Desktop Notification Banner) */}
      <div className="flex items-center justify-between pb-1.5 border-b border-slate-100/90 dark:border-teal-900/40">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-md bg-[#00695C] text-white flex items-center justify-center font-black text-[9px] shadow-2xs">
            P
          </div>
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 tracking-wider uppercase">
            PantauPKL
          </span>
          <span className="text-slate-300 dark:text-slate-600 text-[10px]">•</span>
          <span className="text-[10px] text-slate-400 font-medium">Baru saja</span>
        </div>

        <button
          type="button"
          onClick={triggerDismiss}
          title="Tutup notifikasi (Esc)"
          aria-label="Tutup notifikasi"
          className="p-1 -mr-1 -mt-0.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Notification Body */}
      <div className="flex items-start gap-2.5 pt-2">
        {/* Status Icon */}
        <div
          className={`w-7 h-7 rounded-xl border ${typeConfig.iconBg} flex items-center justify-center shrink-0 mt-0.5 shadow-2xs`}
        >
          {typeConfig.icon}
        </div>

        {/* Text Details */}
        <div className="flex-1 min-w-0 pr-1">
          <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-slate-100 leading-snug truncate">
            {displayTitle}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-0.5 break-words line-clamp-2">
            {displayMessage}
          </p>
        </div>
      </div>
    </div>
  );
};

