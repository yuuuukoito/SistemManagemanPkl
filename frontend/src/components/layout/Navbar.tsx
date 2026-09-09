'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import { LogOut, User, Bell, Shield, Sparkles, CheckCheck, ExternalLink, X, Trash2, Menu } from 'lucide-react';

interface NavbarProps {
  onToggleSidebar?: () => void;
  isMobileSidebarOpen?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, isMobileSidebarOpen }) => {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [showNotifDropdown, setShowNotifDropdown] = useState<boolean>(false);

  const notifRef = useRef<HTMLDivElement>(null);

  // Close notification dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifDropdown(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowNotifDropdown(false);
      }
    };

    if (showNotifDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showNotifDropdown]);

  const loadNotifications = async () => {
    if (!user) return;
    const res = await api.get('/notifications');
    if (res.success && res.data) {
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 15000); // Polling every 15s
    return () => clearInterval(interval);
  }, [user]);

  const handleMarkAllRead = async () => {
    await api.patch('/notifications/all/read', {});
    loadNotifications();
  };

  const handleDeleteNotif = async (id: number | 'all', e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    await api.delete(`/notifications/${id}`);
    loadNotifications();
  };

  const handleNotificationClick = async (notif: any) => {
    setShowNotifDropdown(false);
    if (!notif.isRead) {
      await api.patch(`/notifications/${notif.id}/read`, {});
      loadNotifications();
    }
    if (notif.link) {
      window.location.href = notif.link;
    }
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">Super Admin</span>;
      case 'ADMIN_PKL':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">Admin PKL</span>;
      case 'TEACHER':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">Guru Pembimbing</span>;
      case 'COMPANY_SUPERVISOR':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">Pembimbing Industri</span>;
      case 'STUDENT':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">Siswa PKL</span>;
      default:
        return null;
    }
  };

  return (
    <header className="h-16 shrink-0 flex items-center justify-between px-4 sm:px-6 bg-white/95 backdrop-blur border-b border-slate-200 z-30 transition-all">
      <div className="flex items-center gap-2 sm:gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2 -ml-1 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition md:hidden cursor-pointer"
            title={isMobileSidebarOpen ? 'Tutup Menu' : 'Buka Menu'}
          >
            {isMobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        )}
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-bold text-base sm:text-lg shadow-md shadow-indigo-200">
            PKL
          </div>
          <div>
            <h1 className="font-bold text-slate-800 text-xs sm:text-sm tracking-tight leading-tight truncate max-w-[150px] sm:max-w-none">
              Sistem Manajemen PKL
            </h1>
            <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium hidden sm:block">SMK RPL Digital Platform • 2026</p>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <div className="hidden lg:flex items-center gap-2">
          {getRoleBadge(user?.role)}
        </div>

        {/* Notification Bell Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            title="Notifikasi"
            className="relative p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full mt-2 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-slate-800">Notifikasi</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded-full">
                      {unreadCount} Baru
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[11px] font-bold text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
                      title="Tandai semua notifikasi sudah dibaca"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Dibaca
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      onClick={(e) => handleDeleteNotif('all', e)}
                      className="text-[11px] font-bold text-rose-600 hover:underline flex items-center gap-1 cursor-pointer ml-1"
                      title="Hapus semua notifikasi"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Hapus
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowNotifDropdown(false)}
                    className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition ml-1 cursor-pointer"
                    title="Tutup Notifikasi"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-400 py-8 text-center">Belum ada notifikasi.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => handleNotificationClick(n)}
                      className={`p-3 text-xs transition cursor-pointer hover:bg-slate-50 flex items-start justify-between gap-2 group ${
                        !n.isRead ? 'bg-indigo-50/40 font-semibold' : 'text-slate-600'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-800 text-xs">{n.title}</span>
                          {!n.isRead && (
                            <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0"></span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">{n.message}</p>
                        <span className="text-[9px] text-slate-400 mt-1 block">
                          {new Date(n.createdAt).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteNotif(n.id, e)}
                        className="text-slate-400 hover:text-rose-600 p-1 hover:bg-rose-50 rounded-lg transition shrink-0 cursor-pointer"
                        title="Hapus notifikasi ini"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Navigation */}
        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <Link
            href="/profil"
            title="Buka Pengaturan Profil"
            className="flex items-center gap-2.5 hover:opacity-80 transition"
          >
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-slate-800 leading-none">{user?.name || 'Pengguna'}</p>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">{user?.email}</p>
            </div>

            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-700 text-white font-bold text-xs shadow-sm">
              {user?.name ? user.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
            </div>
          </Link>

          <button
            onClick={logout}
            title="Keluar / Logout"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors border border-rose-200 cursor-pointer ml-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
};
