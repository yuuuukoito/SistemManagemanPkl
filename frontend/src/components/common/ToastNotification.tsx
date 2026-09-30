'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps {
  type?: ToastType;
  message: string;
  duration?: number; // duration in ms, default 2500ms
  onClose: () => void;
}

export const ToastNotification: React.FC<ToastProps> = ({
  type = 'success',
  message,
  duration = 2500,
  onClose,
}) => {
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [translateY, setTranslateY] = useState(0);
  const [translateX, setTranslateX] = useState(0);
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
    }, 200);
  };

  // Touch handlers for mobile swipe-to-dismiss
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    setTouchStartY(e.touches[0].clientY);
    setTouchStartX(e.touches[0].clientX);
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartY === null || touchStartX === null) return;
    const currentY = e.touches[0].clientY;
    const currentX = e.touches[0].clientX;
    const diffY = currentY - touchStartY;
    const diffX = currentX - touchStartX;

    // Allow swiping up (negative diffY) freely, apply resistance if dragged down
    if (diffY < 0) {
      setTranslateY(diffY);
    } else {
      setTranslateY(diffY * 0.3);
    }
    setTranslateX(diffX);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    // Dismiss if swiped up > 35px or horizontally > 65px
    if (translateY < -35 || Math.abs(translateX) > 65) {
      setIsDismissing(true);
      setTimeout(() => {
        onClose();
      }, 180);
    } else {
      // Snap back to original position
      setTranslateY(0);
      setTranslateX(0);
      setIsPaused(false);
    }
    setTouchStartY(null);
    setTouchStartX(null);
  };

  // Colors & icons tailored per type
  const config = {
    success: {
      bg: 'bg-gradient-to-r from-[#042f2c] via-[#064e3b] to-[#042f2c]',
      border: 'border-emerald-500/40',
      shadow: 'shadow-2xl shadow-emerald-950/50',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
      progressBar: 'bg-emerald-400',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
      title: 'Berhasil',
    },
    error: {
      bg: 'bg-gradient-to-r from-[#3b0d11] via-[#4c1015] to-[#3b0d11]',
      border: 'border-rose-500/40',
      shadow: 'shadow-2xl shadow-rose-950/50',
      icon: <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />,
      progressBar: 'bg-rose-400',
      badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
      title: 'Gagal',
    },
    warning: {
      bg: 'bg-gradient-to-r from-[#422006] via-[#542907] to-[#422006]',
      border: 'border-amber-500/40',
      shadow: 'shadow-2xl shadow-amber-950/50',
      icon: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />,
      progressBar: 'bg-amber-400',
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
      title: 'Pemberitahuan',
    },
    info: {
      bg: 'bg-gradient-to-r from-[#0b2742] via-[#0f3459] to-[#0b2742]',
      border: 'border-sky-500/40',
      shadow: 'shadow-2xl shadow-sky-950/50',
      icon: <Info className="w-5 h-5 text-sky-400 shrink-0" />,
      progressBar: 'bg-sky-400',
      badgeBg: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
      title: 'Informasi',
    },
  }[type];

  // Opacity calculation when dragging
  const dragDistance = Math.sqrt(translateY * translateY + translateX * translateX);
  const opacity = isDismissing
    ? 0
    : isDragging
    ? Math.max(0.3, 1 - dragDistance / 150)
    : 1;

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
          ? `translate(calc(-50% + ${translateX}px), -150%) scale(0.9)`
          : isDragging
          ? `translate(calc(-50% + ${translateX}px), ${translateY}px)`
          : 'translate(-50%, 0)',
        transition: isDragging
          ? 'none'
          : 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease',
        opacity,
      }}
      className={`fixed top-4 left-1/2 z-[99999] w-[94%] sm:w-auto min-w-[320px] max-w-lg rounded-2xl sm:rounded-3xl border ${config.border} ${config.bg} ${config.shadow} text-white backdrop-blur-md p-3.5 sm:p-4 select-none touch-pan-y cursor-grab active:cursor-grabbing pointer-events-auto overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200`}
    >
      {/* Mobile Swipe Hint Handle Bar */}
      <div className="w-10 h-1 bg-white/30 rounded-full mx-auto -mt-1 mb-2 sm:hidden pointer-events-none" />

      <div className="flex items-start gap-3">
        {/* Type Icon */}
        <div className="mt-0.5">{config.icon}</div>

        {/* Message Content */}
        <div className="flex-1 min-w-0 pr-1">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span
              className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${config.badgeBg}`}
            >
              {config.title}
            </span>
            <span className="text-[10px] text-white/50 font-medium hidden sm:inline">
              • Ditutup dalam {Math.ceil(duration / 1000)} dtk
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-100 leading-snug break-words">
            {message}
          </p>
          <span className="text-[10px] text-white/50 sm:hidden block mt-1">
            👆 Geser ke atas / samping untuk menutup
          </span>
        </div>

        {/* Desktop Close Button (X) */}
        <button
          type="button"
          onClick={triggerDismiss}
          title="Tutup notifikasi (Esc)"
          aria-label="Tutup notifikasi"
          className="p-1.5 -mr-1 -mt-1 rounded-xl text-white/70 hover:text-white hover:bg-white/10 active:scale-95 transition cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Bar Timer indicator at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 overflow-hidden">
        <div
          className={`h-full ${config.progressBar}`}
          style={{
            animation: `toastCountdown ${duration}ms linear forwards`,
            animationPlayState: isPaused ? 'paused' : 'running',
          }}
        />
      </div>

      <style jsx>{`
        @keyframes toastCountdown {
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }
      `}</style>
    </div>
  );
};
