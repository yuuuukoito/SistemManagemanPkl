'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { Home, BookOpen, CalendarCheck, User, Users, Award, Shield } from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const { user } = useAuth();
  const role = user?.role;

  // Configure navigation tabs per role
  let items = [
    { label: 'Beranda', href: '/siswa/dashboard', icon: Home },
    { label: 'Logbook', href: '/siswa/jurnal', icon: BookOpen },
    { label: 'Presensi', href: '/siswa/absensi', icon: CalendarCheck },
    { label: 'Profil', href: '/siswa/kartu-peserta', icon: User },
  ];

  if (role === 'TEACHER') {
    items = [
      { label: 'Beranda', href: '/guru/dashboard', icon: Home },
      { label: 'Logbook', href: '/guru/review-jurnal', icon: BookOpen },
      { label: 'Presensi', href: '/guru/absensi', icon: CalendarCheck },
      { label: 'Profil', href: '/profil', icon: User },
    ];
  } else if (role === 'COMPANY_SUPERVISOR') {
    items = [
      { label: 'Beranda', href: '/industri/dashboard', icon: Home },
      { label: 'Logbook', href: '/industri/jurnal', icon: BookOpen },
      { label: 'Presensi', href: '/industri/absensi', icon: CalendarCheck },
      { label: 'Profil', href: '/profil', icon: User },
    ];
  } else if (role === 'SUPER_ADMIN' || role === 'ADMIN_PKL') {
    items = [
      { label: 'Beranda', href: '/admin/dashboard', icon: Home },
      { label: 'Siswa', href: '/admin/siswa', icon: Users },
      { label: 'Presensi', href: '/admin/pengaturan', icon: CalendarCheck },
      { label: 'Profil', href: '/profil', icon: User },
    ];
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-4 flex items-center justify-around z-30 shadow-lg">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href || (item.href !== '/siswa/dashboard' && item.href !== '/admin/dashboard' && pathname?.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition ${
              isActive ? 'text-[#00695C] font-bold' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <div className={`p-1 rounded-xl transition ${isActive ? 'bg-[#E6F4EA]' : ''}`}>
              <Icon className="w-5 h-5" />
            </div>
            <span className="text-[10px] tracking-tight">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
