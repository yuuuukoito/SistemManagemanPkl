'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Building2,
  Calendar,
  Layers,
  FileCheck2,
  CalendarCheck,
  BookOpen,
  ClipboardList,
  Award,
  FileText,
  ShieldCheck,
  UserCheck,
  CreditCard,
  UserCog,
  Settings,
  Clock,
} from 'lucide-react';

interface SidebarProps {
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpenMobile, onCloseMobile }) => {
  const pathname = usePathname();
  const { user } = useAuth();
  const role = user?.role;

  let navItems: { label: string; href: string; icon: React.ReactNode }[] = [];

  if (role === 'SUPER_ADMIN' || role === 'ADMIN_PKL') {
    navItems = [
      { label: 'Dashboard Admin', href: '/admin/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Data Siswa', href: '/admin/siswa', icon: <Users className="w-4 h-4" /> },
      { label: 'Guru Pembimbing', href: '/admin/guru', icon: <GraduationCap className="w-4 h-4" /> },
      { label: 'Perusahaan (DUDI)', href: '/admin/perusahaan', icon: <Building2 className="w-4 h-4" /> },
      { label: 'Periode PKL', href: '/admin/periode', icon: <Calendar className="w-4 h-4" /> },
      { label: 'Penempatan Siswa', href: '/admin/penempatan', icon: <Layers className="w-4 h-4" /> },
      { label: 'Jadwal Presensi', href: '/admin/pengaturan', icon: <Clock className="w-4 h-4" /> },
      { label: 'Rekap & Laporan', href: '/admin/laporan', icon: <FileText className="w-4 h-4" /> },
      { label: 'Manajemen Akun User', href: '/admin/users', icon: <UserCog className="w-4 h-4" /> },
    ];
  } else if (role === 'STUDENT') {
    navItems = [
      { label: 'Dashboard Siswa', href: '/siswa/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Absensi Web PKL', href: '/siswa/absensi', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Jurnal Harian & Foto', href: '/siswa/jurnal', icon: <BookOpen className="w-4 h-4" /> },
      { label: 'Kartu Peserta PKL', href: '/siswa/kartu-peserta', icon: <CreditCard className="w-4 h-4" /> },
    ];
  } else if (role === 'TEACHER') {
    navItems = [
      { label: 'Dashboard Guru', href: '/guru/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Rekap Absensi Siswa', href: '/guru/absensi', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Review Jurnal Siswa', href: '/guru/review-jurnal', icon: <FileCheck2 className="w-4 h-4" /> },
      { label: 'Catatan Monitoring', href: '/guru/monitoring', icon: <ClipboardList className="w-4 h-4" /> },
      { label: 'Penilaian Sekolah', href: '/guru/penilaian', icon: <Award className="w-4 h-4" /> },
    ];
  } else if (role === 'COMPANY_SUPERVISOR') {
    navItems = [
      { label: 'Dashboard Industri', href: '/industri/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Rekap Absensi Siswa', href: '/industri/absensi', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Jurnal Harian Siswa', href: '/industri/jurnal', icon: <BookOpen className="w-4 h-4" /> },
      { label: 'Validasi & Penilaian', href: '/industri/penilaian', icon: <Award className="w-4 h-4" /> },
    ];
  }

  const renderContent = () => (
    <>
      <div>
        <div className="px-3 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
          <span>Menu Navigasi</span>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="md:hidden text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              title="Tutup Menu"
            >
              ✕
            </button>
          )}
        </div>
        <nav className="mt-2 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/50 font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-3 mt-3 border-t border-slate-800/80">
            <Link
              href="/profil"
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                pathname === '/profil'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/50 font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Pengaturan Profil</span>
            </Link>
          </div>
        </nav>
      </div>

      <div className="pt-4 mt-auto border-t border-slate-800">
        <div className="bg-slate-800/60 rounded-xl p-3 mb-2 border border-slate-700/50">
          <p className="text-[11px] font-semibold text-slate-400">Tahun Ajaran 2025/2026</p>
          <p className="text-xs font-bold text-indigo-400 mt-0.5">SMK RPL Digital</p>
          <div className="flex items-center gap-1.5 mt-2 text-[10px] text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Server API Terhubung
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 h-full overflow-y-auto bg-slate-900 text-slate-300 flex-col justify-between p-4 border-r border-slate-800">
        {renderContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-200"
        />
      )}

      {/* Mobile Slide-over Sidebar Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 h-full bg-slate-900 text-slate-300 flex flex-col justify-between p-4 border-r border-slate-800 transform transition-transform duration-300 ease-in-out md:hidden ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderContent()}
      </aside>
    </>
  );
};
