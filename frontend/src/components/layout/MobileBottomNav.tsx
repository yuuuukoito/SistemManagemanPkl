'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import {
  Home,
  BookOpen,
  CalendarCheck,
  User,
  ClipboardList,
  Award,
} from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const { user } = useAuth();
  const role = user?.role;

  // Super Admin & Admin PKL tidak menggunakan bilah navigasi bawah (menggunakan drawer sidebar lengkap)
  if (!user || !role || role === 'SUPER_ADMIN' || role === 'ADMIN_PKL') {
    return null;
  }

  // Konfigurasi tab navigasi bawah yang disesuaikan untuk masing-masing peran
  let items = [
    { label: 'Beranda', href: '/siswa/dashboard', icon: Home },
    { label: 'Presensi', href: '/siswa/absensi', icon: CalendarCheck },
    { label: 'Logbook', href: '/siswa/jurnal', icon: BookOpen },
    { label: 'Profil', href: '/siswa/kartu-peserta', icon: User },
  ];

  if (role === 'TEACHER') {
    items = [
      { label: 'Beranda', href: '/guru/dashboard', icon: Home },
      { label: 'Presensi', href: '/guru/absensi', icon: CalendarCheck },
      { label: 'Logbook', href: '/guru/review-jurnal', icon: BookOpen },
      { label: 'Monev', href: '/guru/monitoring', icon: ClipboardList },
      { label: 'Penilaian', href: '/guru/penilaian', icon: Award },
    ];
  } else if (role === 'COMPANY_SUPERVISOR') {
    items = [
      { label: 'Beranda', href: '/industri/dashboard', icon: Home },
      { label: 'Presensi', href: '/industri/absensi', icon: CalendarCheck },
      { label: 'Logbook', href: '/industri/jurnal', icon: BookOpen },
      { label: 'Penilaian', href: '/industri/penilaian', icon: Award },
      { label: 'Profil', href: '/profil', icon: User },
    ];
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-[4.25rem] bg-white/95 dark:bg-[#0d1917]/95 backdrop-blur-md border-t border-slate-200/90 dark:border-teal-900/40 px-1.5 flex items-center justify-around z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href ||
          (item.href !== '/siswa/dashboard' &&
            item.href !== '/guru/dashboard' &&
            item.href !== '/industri/dashboard' &&
            item.href !== '/admin/dashboard' &&
            pathname?.startsWith(`${item.href}/`));

        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-col items-center justify-center flex-1 py-1 group select-none active:scale-90 transition-transform duration-150"
          >
            {/* Animated Solid Green Circle Pop-Up when Active */}
            <div
              className={`flex items-center justify-center transition-all duration-300 ease-out ${
                isActive
                  ? 'w-11 h-11 rounded-full bg-gradient-to-tr from-[#00695C] to-[#00897B] text-white shadow-lg shadow-teal-900/35 -translate-y-3.5 scale-105 border-2 border-white dark:border-[#0d1917]'
                  : 'w-9 h-9 rounded-xl text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'
              }`}
            >
              <Icon
                className={`transition-all duration-300 ${
                  isActive
                    ? 'w-5 h-5 text-white stroke-[2.25] scale-110 drop-shadow-xs'
                    : 'w-5 h-5 text-slate-400 group-hover:text-slate-600'
                }`}
              />
            </div>

            {/* Label Under Icon */}
            <span
              className={`text-[10px] tracking-tight transition-all duration-200 ${
                isActive
                  ? 'font-bold text-[#00695C] dark:text-teal-400 -mt-2.5 scale-105'
                  : 'font-medium text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 mt-0.5'
              }`}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};
