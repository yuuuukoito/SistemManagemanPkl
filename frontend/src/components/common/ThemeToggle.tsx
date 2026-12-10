'use client';

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/lib/themeContext';

interface ThemeToggleProps {
  variant?: 'navbar' | 'floating';
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = 'navbar',
  className = '',
}) => {
  const { isDark, mounted, toggleTheme } = useTheme();

  const label = isDark ? 'Ubah ke Mode Terang' : 'Ubah ke Mode Gelap';

  if (variant === 'floating') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        title={label}
        aria-label={label}
        className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border shadow-sm ${
          mounted && isDark
            ? 'bg-slate-900/85 hover:bg-slate-800 text-teal-200 border-slate-700'
            : 'bg-white/90 hover:bg-white text-slate-700 border-slate-200'
        } ${className}`}
      >
        {mounted && isDark ? (
          <>
            <Sun className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="hidden sm:inline">Mode Terang</span>
          </>
        ) : (
          <>
            <Moon className="w-4 h-4 text-[#00695C] shrink-0" />
            <span className="hidden sm:inline">Mode Gelap</span>
          </>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={label}
      aria-label={label}
      className={`p-2.5 rounded-xl transition cursor-pointer flex items-center justify-center border border-transparent ${
        mounted && isDark
          ? 'text-amber-300 hover:text-amber-200 hover:bg-slate-800'
          : 'text-slate-600 hover:text-[#00695C] hover:bg-teal-50/70'
      } ${className}`}
    >
      {mounted && isDark ? (
        <Sun className="w-5 h-5" />
      ) : (
        <Moon className="w-5 h-5" />
      )}
    </button>
  );
};
