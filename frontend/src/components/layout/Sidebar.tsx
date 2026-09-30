'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { PantauLogo } from '@/components/common/PantauLogo';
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
  UserCog,
  Settings,
  Clock,
  LogOut,
  X,
} from 'lucide-react';

interface SidebarProps {
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpenMobile, onCloseMobile }) => {
  const pathname = usePathname();
  const { user, logout } = useAuth();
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
      { label: 'Beranda Siswa', href: '/siswa/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Presensi Harian', href: '/siswa/absensi', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Logbook Aktivitas', href: '/siswa/jurnal', icon: <BookOpen className="w-4 h-4" /> },
      { label: 'Profil & Kartu', href: '/siswa/kartu-peserta', icon: <Users className="w-4 h-4" /> },
    ];
  } else if (role === 'TEACHER') {
    navItems = [
      { label: 'Dashboard Guru', href: '/guru/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Monitoring Presensi', href: '/guru/absensi', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Verifikasi Logbook', href: '/guru/review-jurnal', icon: <FileCheck2 className="w-4 h-4" /> },
      { label: 'Catatan Monev', href: '/guru/monitoring', icon: <ClipboardList className="w-4 h-4" /> },
      { label: 'Penilaian Sekolah', href: '/guru/penilaian', icon: <Award className="w-4 h-4" /> },
    ];
  } else if (role === 'COMPANY_SUPERVISOR') {
    navItems = [
      { label: 'Dashboard DUDI', href: '/industri/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Presensi Siswa', href: '/industri/absensi', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Review Logbook', href: '/industri/jurnal', icon: <BookOpen className="w-4 h-4" /> },
      { label: 'Evaluasi & Nilai', href: '/industri/penilaian', icon: <Award className="w-4 h-4" /> },
    ];
  }

  const renderContent = () => (
    <>
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-3 py-3 border-b border-teal-900/60 mb-3">
          <PantauLogo size="md" subtitle="SISTEM MANAJEMEN PKL" theme="dark" />
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="md:hidden text-teal-300 hover:text-white p-1 rounded-lg hover:bg-teal-900"
              title="Tutup Menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Section title */}
        <div className="px-3.5 py-1.5 text-[10px] font-bold text-teal-300/70 uppercase tracking-wider">
          MENU NAVIGASI
        </div>

        {/* Nav Items */}
        <nav className="mt-1 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/admin/dashboard' && pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#0D9488] text-white shadow-md font-bold'
                    : 'text-teal-100/70 hover:text-white hover:bg-teal-900/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? 'text-white' : 'text-teal-300/80'}>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {isActive && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
              </Link>
            );
          })}

          <div className="pt-3 mt-3 border-t border-teal-900/60">
            <Link
              href="/profil"
              onClick={onCloseMobile}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                pathname === '/profil'
                  ? 'bg-[#0D9488] text-white shadow-md font-bold'
                  : 'text-teal-100/70 hover:text-white hover:bg-teal-900/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <Settings className="w-4 h-4 text-teal-300/80" />
                <span>Pengaturan Profil</span>
              </div>
              {pathname === '/profil' && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
            </Link>
          </div>
        </nav>
      </div>

      {/* Footer Info Box (Matching PDF Page 29) */}
      <div className="pt-4 mt-auto border-t border-teal-900/60">
        <div className="bg-[#053d32] rounded-2xl p-3.5 border border-teal-800/40">
          <p className="text-[10px] font-medium text-teal-300/80">Tahun Ajaran 2026/2027</p>
          <p className="text-xs font-bold text-white mt-0.5">SMK Muhammadiyah Pakem</p>
          <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Server API Terhubung
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 h-full overflow-y-auto bg-[#042f2c] text-white flex-col justify-between p-4 border-r border-teal-950 shadow-xl">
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
        className={`fixed inset-y-0 left-0 z-50 w-72 h-full bg-[#042f2c] text-white flex flex-col justify-between p-4 border-r border-teal-950 shadow-2xl transform transition-transform duration-300 ease-in-out md:hidden ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderContent()}
      </aside>
    </>
  );
};
