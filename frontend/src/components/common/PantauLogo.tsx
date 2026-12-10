import React from 'react';

interface PantauLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  subtitle?: string;
  theme?: 'light' | 'dark';
}

export const PantauLogo: React.FC<PantauLogoProps> = ({
  size = 'md',
  showText = true,
  subtitle,
  theme = 'light',
}) => {
  const iconSizeClasses = {
    sm: 'w-7 h-7 text-sm rounded-xl',
    md: 'w-9 h-9 text-base rounded-xl',
    lg: 'w-12 h-12 text-xl rounded-2xl',
    xl: 'w-16 h-16 text-2xl rounded-2xl shadow-lg shadow-teal-900/30',
  }[size];

  const titleSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm font-bold',
    lg: 'text-lg font-extrabold',
    xl: 'text-2xl font-black',
  }[size];

  return (
    <div className="flex items-center gap-2.5">
      {/* Official P• Badge Icon */}
      <div
        className={`${iconSizeClasses} flex items-center justify-center font-black tracking-tighter text-white shrink-0 shadow-sm transition-transform select-none`}
        style={{
          background: 'linear-gradient(135deg, #10B981 0%, #0D9488 50%, #00695C 100%)',
          border: '1px solid rgba(255, 255, 255, 0.25)',
        }}
      >
        <span className="flex items-baseline">
          P<span className="w-1.5 h-1.5 rounded-full bg-white ml-0.5 mb-1 inline-block"></span>
        </span>
      </div>

      {showText && (
        <div className="leading-tight">
          <div className={`${titleSizeClasses} tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-800 dark:text-slate-100'}`}>
            Pantau<span className="text-teal-600 dark:text-teal-400 font-extrabold">PKL</span>
          </div>
          {subtitle && (
            <p className={`text-[10px] sm:text-[11px] font-medium tracking-tight ${theme === 'dark' ? 'text-teal-200/80' : 'text-slate-500 dark:text-slate-400'}`}>
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
