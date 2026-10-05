'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { useToast } from '@/lib/toastContext';
import { api } from '@/lib/api';
import { PantauLogo } from '@/components/common/PantauLogo';
import { LogOut, Bell, CheckCheck, X, Trash2, Menu, BellRing } from 'lucide-react';
import {
  initSystemNotifications,
  getNotificationPermission,
  requestNotificationPermission,
  sendSystemNotification,
} from '@/lib/systemNotification';

interface NavbarProps {
  onToggleSidebar?: () => void;
  isMobileSidebarOpen?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, isMobileSidebarOpen }) => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [showNotifDropdown, setShowNotifDropdown] = useState<boolean>(false);
  const [notifPermission, setNotifPermission] = useState<string>('default');

  const notifRef = useRef<HTMLDivElement>(null);
  const knownNotifIdsRef = useRef<Set<number>>(new Set());
  const isInitialLoadRef = useRef<boolean>(true);

  useEffect(() => {
    initSystemNotifications();
    if (typeof window !== 'undefined') {
      setNotifPermission(getNotificationPermission());
    }
  }, []);

  const handleEnableNotification = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      setNotifPermission('granted');
      showToast('success', '🔔 Gelembung notifikasi HP & Laptop berhasil diaktifkan!', 4000);
      sendSystemNotification('PantauPKL Aktif 🚀', {
        body: 'Notifikasi gelembung sistem siap menerima pembaruan presensi & logbook!',
        url: user?.role === 'STUDENT' ? '/siswa/dashboard' : '/guru/dashboard',
      });
    } else {
      showToast('warning', 'Izin notifikasi tidak diberikan atau diblokir di browser.', 4000);
    }
  };

  // Play subtle sound chime for new incoming notifications
  const playNotifSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12); // A5

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    } catch {
      // Audio autoplay policy fallback
    }
  };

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
    try {
      const res = await api.get('/notifications');
      if (res.success && res.data) {
        const list = res.data.notifications || [];
        setNotifications(list);
        setUnreadCount(res.data.unreadCount || 0);

        if (isInitialLoadRef.current) {
          // Initialize known IDs so we don't alert old unread notifs on page refresh
          list.forEach((n: any) => knownNotifIdsRef.current.add(n.id));
          isInitialLoadRef.current = false;
        } else {
          // Detect brand new unread notifications that arrived while user is active
          const brandNew = list.filter(
            (n: any) => !n.isRead && !knownNotifIdsRef.current.has(n.id)
          );

          if (brandNew.length > 0) {
            brandNew.forEach((n: any) => {
              knownNotifIdsRef.current.add(n.id);
              // Pop up toast alert on top of screen
              showToast(
                n.type === 'ERROR' ? 'error' : n.type === 'WARNING' ? 'warning' : 'info',
                `🔔 ${n.title}: ${n.message}`,
                5000
              );

              // Native system notification (Android notification bar / Windows notification center)
              const targetUrl = getNormalizedLink(n.link);
              sendSystemNotification(n.title, {
                body: n.message,
                url: targetUrl,
              });
            });

            playNotifSound();

            // Broadcast event so active views (e.g. attendance / journal list) can auto-refresh
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('pantau_new_notification', { detail: brandNew }));
            }
          }
        }
      }
    } catch {
      // Silent error during background poll
    }
  };

  useEffect(() => {
    loadNotifications();
    // Fast polling every 4 seconds for responsive real-time experience
    const interval = setInterval(loadNotifications, 4000);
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

  // Convert raw notification link into correct current role's route
  const getNormalizedLink = (rawLink?: string) => {
    if (!rawLink) return '';
    let link = rawLink.trim();

    // Fix legacy /guru/kehadiran to /guru/absensi or /industri/absensi
    if (link === '/guru/kehadiran' || link === '/guru/absensi') {
      return user?.role === 'COMPANY_SUPERVISOR' ? '/industri/absensi' : '/guru/absensi';
    }

    // Role-specific mapping for company supervisors / mentors
    if (user?.role === 'COMPANY_SUPERVISOR') {
      if (link.startsWith('/guru/review-jurnal')) return '/industri/jurnal';
      if (link.startsWith('/guru/absensi') || link.startsWith('/guru/kehadiran')) return '/industri/absensi';
      if (link.startsWith('/guru/')) return '/industri/dashboard';
    }

    // Role-specific mapping for students
    if (user?.role === 'STUDENT') {
      if (link.startsWith('/guru/') || link.startsWith('/industri/') || link.startsWith('/admin/')) {
        return '/siswa/dashboard';
      }
    }

    return link;
  };

  const handleNotificationClick = async (notif: any) => {
    setShowNotifDropdown(false);
    if (!notif.isRead) {
      await api.patch(`/notifications/${notif.id}/read`, {});
      loadNotifications();
    }
    const targetLink = getNormalizedLink(notif.link);
    if (targetLink) {
      router.push(targetLink);
    }
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E6F4EA] text-[#00695C] border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
            Super Admin
          </span>
        );
      case 'ADMIN_PKL':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E6F4EA] text-[#00695C] border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
            Admin PKL
          </span>
        );
      case 'TEACHER':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E6F4EA] text-[#064E3B] border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
            Guru Pembimbing
          </span>
        );
      case 'COMPANY_SUPERVISOR':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Mentor Industri
          </span>
        );
      case 'STUDENT':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E6F4EA] text-[#00695C] border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
            Siswa PKL
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <header className="h-16 shrink-0 flex items-center justify-between px-4 sm:px-6 bg-white border-b border-slate-200/90 z-30 transition-all shadow-xs">
      <div className="flex items-center gap-2 sm:gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2 -ml-1 text-slate-600 hover:text-teal-700 hover:bg-slate-100 rounded-xl transition md:hidden cursor-pointer"
            title={isMobileSidebarOpen ? 'Tutup Menu' : 'Buka Menu'}
          >
            {isMobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        )}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="md:hidden">
            <PantauLogo size="sm" showText={false} />
          </div>
          <div>
            <h1 className="font-bold text-slate-900 text-xs sm:text-sm tracking-tight leading-tight">
              Sistem Manajemen PKL
            </h1>
            <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium">
              SMK Digital Platform • Dashboard Pusat 2026
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Role pill badge (matching PDF top bar) */}
        <div className="hidden sm:flex items-center gap-2">
          {getRoleBadge(user?.role)}
        </div>

        {/* Quick System Notif Permission Prompt Pill */}
        {notifPermission !== 'granted' && (
          <button
            type="button"
            onClick={handleEnableNotification}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition cursor-pointer active:scale-95 shadow-2xs"
            title="Klik untuk mengaktifkan notifikasi gelembung sistem di HP dan Laptop"
          >
            <BellRing className="w-3.5 h-3.5 text-amber-600 animate-bounce" />
            <span className="hidden sm:inline">Aktifkan Notif HP</span>
            <span className="sm:hidden">Notif HP</span>
          </button>
        )}

        {/* Notification Bell Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            title="Notifikasi"
            className="relative p-2 text-slate-500 hover:text-teal-700 hover:bg-teal-50 rounded-xl transition cursor-pointer"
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
                    <span className="px-2 py-0.5 bg-teal-100 text-teal-800 text-[10px] font-bold rounded-full">
                      {unreadCount} Baru
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[11px] font-bold text-teal-700 hover:underline flex items-center gap-1 cursor-pointer"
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

              {/* Native System Push Notification Permission Activation Banner */}
              {notifPermission !== 'granted' && (
                <div className="p-3 bg-gradient-to-r from-teal-50 via-emerald-50 to-teal-50 border-b border-teal-100 flex items-center justify-between gap-2.5">
                  <div className="text-[11px] text-teal-950 leading-snug">
                    <span className="font-bold flex items-center gap-1.5 text-teal-900">
                      <BellRing className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      Aktifkan Gelembung Notifikasi HP & Laptop
                    </span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      Agar notifikasi muncul di bar HP saat membuka aplikasi lain.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleEnableNotification}
                    className="px-3 py-1.5 bg-[#00695C] hover:bg-[#004D40] text-white text-[11px] font-bold rounded-xl shrink-0 transition shadow-xs cursor-pointer active:scale-95"
                  >
                    Aktifkan
                  </button>
                </div>
              )}

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-400 py-8 text-center">Belum ada notifikasi baru.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => handleNotificationClick(n)}
                      className={`p-3 text-xs transition cursor-pointer hover:bg-teal-50/40 flex items-start justify-between gap-2 group ${
                        !n.isRead ? 'bg-teal-50/60 font-semibold' : 'text-slate-600'
                      }`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-800 text-xs">{n.title}</span>
                          {!n.isRead && (
                            <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0"></span>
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

        {/* User Profile Pill & Logout (matching PDF Page 29 top right) */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
          <Link
            href="/profil"
            title="Buka Pengaturan Profil"
            className="flex items-center gap-2 hover:opacity-85 transition"
          >
            <div className="w-8 h-8 rounded-full bg-[#00897B] text-white flex items-center justify-center font-bold text-xs shadow-sm">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="text-left hidden lg:block leading-tight">
              <p className="text-xs font-bold text-slate-800">{user?.name || 'Pengguna'}</p>
              <p className="text-[10px] text-slate-500 truncate max-w-[150px]">@{user?.username || 'user'}</p>
            </div>
          </Link>

          <button
            onClick={logout}
            title="Keluar dari Akun"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-rose-700 bg-slate-50 hover:bg-rose-50 rounded-xl transition-colors border border-slate-200 cursor-pointer ml-1"
          >
            <LogOut className="w-3.5 h-3.5 text-rose-500" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
};
