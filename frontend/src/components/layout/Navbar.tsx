'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { useToast } from '@/lib/toastContext';
import { api } from '@/lib/api';
import { PantauLogo } from '@/components/common/PantauLogo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { LogOut, Bell, CheckCheck, X, Trash2, Menu, BellRing, AlertTriangle } from 'lucide-react';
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
    if (typeof window === 'undefined') return;
    const currentPerm = getNotificationPermission();
    if (currentPerm === 'denied') {
      showToast(
        'warning',
        'Izin notifikasi diblokir di browser. Klik ikon gembok / setelan di sebelah URL browser, lalu ubah "Notifikasi" ke "Izinkan".',
        6000,
        'Izin Diblokir di Browser'
      );
      setNotifPermission('denied');
      return;
    }

    const granted = await requestNotificationPermission();
    const updated = getNotificationPermission();
    setNotifPermission(updated);

    if (granted || updated === 'granted') {
      setNotifPermission('granted');
      playNotifSound();
      showToast('success', 'Notifikasi sistem perangkat berhasil diaktifkan!', 3500, 'Notifikasi Aktif');
      sendSystemNotification('PantauPKL Aktif', {
        body: 'Notifikasi sistem siap menerima pembaruan presensi & logbook!',
        url: user?.role === 'COMPANY_SUPERVISOR' ? '/industri/dashboard' : '/guru/dashboard',
      });
    } else {
      showToast('warning', 'Izin notifikasi belum diizinkan atau ditutup oleh pengguna.', 4000, 'Belum Diaktifkan');
    }
  };

  const handleTestNotification = async () => {
    playNotifSound();
    showToast('info', 'Uji coba notifikasi PantauPKL berhasil dimunculkan!', 3500, 'Tes Suara & Notif');
    await sendSystemNotification('PantauPKL: Uji Coba Berhasil', {
      body: 'Notifikasi sistem perangkat Anda berfungsi dengan normal!',
      url: user?.role === 'COMPANY_SUPERVISOR' ? '/industri/dashboard' : '/guru/dashboard',
    });
  };

  const handleCheckPermission = () => {
    if (typeof window === 'undefined') return;
    const perm = getNotificationPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      showToast('success', 'Izin notifikasi browser kini sudah aktif!', 3000, 'Izin Aktif');
    } else if (perm === 'denied') {
      showToast(
        'warning',
        'Notifikasi masih berstatus diblokir di browser. Silakan klik ikon gembok di sebelah URL untuk mengizinkan.',
        5000,
        'Masih Diblokir'
      );
    } else {
      showToast('info', 'Klik tombol "Aktifkan" untuk memberikan izin notifikasi.', 3500, 'Belum Diatur');
    }
  };

  const toggleNotifDropdown = () => {
    const nextState = !showNotifDropdown;
    setShowNotifDropdown(nextState);
    if (nextState) {
      loadNotifications();
      if (typeof window !== 'undefined') {
        setNotifPermission(getNotificationPermission());
      }
    }
  };

  // Play subtle sound chime for new incoming notifications (soft native-like ding)
  const playNotifSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, now);
      osc.frequency.setValueAtTime(880, now + 0.08);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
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
              // Pop up sleek toast alert on top of screen
              showToast(
                n.type === 'ERROR' ? 'error' : n.type === 'WARNING' ? 'warning' : 'info',
                n.message,
                4500,
                n.title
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
    // Balanced polling interval (10s) with visibility check to reduce tunnel/network contention
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        loadNotifications();
      }
    }, 10000);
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
    <header className="h-16 shrink-0 flex items-center justify-between px-3 sm:px-6 bg-white dark:bg-[#0d1917] border-b border-slate-200/90 dark:border-teal-900/40 relative z-40 transition-colors shadow-xs">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 mr-2">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2 -ml-1 text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition md:hidden cursor-pointer shrink-0"
            title={isMobileSidebarOpen ? 'Tutup Menu' : 'Buka Menu'}
          >
            {isMobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        )}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="md:hidden shrink-0">
            <PantauLogo size="sm" showText={false} />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-slate-900 dark:text-slate-100 text-xs sm:text-sm tracking-tight leading-tight truncate">
              <span className="sm:hidden">PantauPKL</span>
              <span className="hidden sm:inline">Sistem Manajemen PKL</span>
            </h1>
            <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden sm:block truncate">
              SMK Digital Platform • Dashboard Pusat 2026
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Role pill badge (matching PDF top bar) */}
        <div className="hidden sm:flex items-center gap-2">
          {getRoleBadge(user?.role)}
        </div>

        {/* Theme Switcher (Light / Dark Mode) */}
        <ThemeToggle variant="navbar" />

        {/* Notification Bell Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={toggleNotifDropdown}
            title="Notifikasi"
            aria-label="Buka notifikasi"
            className={`relative p-2.5 rounded-xl transition cursor-pointer flex items-center justify-center ${
              showNotifDropdown
                ? 'bg-teal-50 dark:bg-teal-950/60 text-[#00695C] dark:text-teal-300 ring-2 ring-teal-500/20'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#00695C] dark:hover:text-teal-300 hover:bg-teal-50/70 dark:hover:bg-slate-800'
            }`}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-xs animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <div className="fixed inset-x-3 top-18 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full mt-2 sm:w-[420px] bg-white dark:bg-[#111e1c] rounded-2xl border border-slate-200 dark:border-teal-900/50 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150 flex flex-col max-h-[85vh] sm:max-h-[580px] overflow-hidden">
              <div className="p-3.5 border-b border-slate-100 dark:border-teal-900/40 flex items-center justify-between bg-slate-50/90 dark:bg-[#152421] shrink-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-800 dark:text-slate-100">Notifikasi</span>
                  {unreadCount > 0 ? (
                    <span className="px-2 py-0.5 bg-teal-100 text-[#00695C] text-[10px] font-bold rounded-full">
                      {unreadCount} Baru
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-slate-200 text-slate-600 text-[10px] font-semibold rounded-full">
                      Semua Terbaca
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="px-2 py-1 text-[11px] font-bold text-teal-700 hover:text-teal-900 hover:bg-teal-50 rounded-lg flex items-center gap-1 transition cursor-pointer"
                      title="Tandai semua notifikasi sudah dibaca"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Dibaca
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteNotif('all', e)}
                      className="px-2 py-1 text-[11px] font-bold text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg flex items-center gap-1 transition cursor-pointer ml-0.5"
                      title="Hapus semua notifikasi"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Bersihkan
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowNotifDropdown(false)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 rounded-lg transition ml-0.5 cursor-pointer"
                    title="Tutup Notifikasi"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Native System Push Notification Permission Activation Banner */}
              {notifPermission === 'granted' ? (
                <div className="px-3.5 py-2.5 bg-emerald-50/80 border-b border-emerald-100 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-emerald-900 truncate">
                        Notifikasi Perangkat: Aktif
                      </p>
                      <p className="text-[10px] text-emerald-700 truncate">
                        Pemberitahuan muncul di HP & Laptop Anda
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleTestNotification}
                    className="px-2.5 py-1 bg-white hover:bg-emerald-100/70 text-emerald-800 text-[10px] font-bold rounded-lg border border-emerald-200 shrink-0 transition shadow-2xs cursor-pointer active:scale-95"
                    title="Kirim notifikasi uji coba ke perangkat"
                  >
                    Uji Notifikasi
                  </button>
                </div>
              ) : notifPermission === 'denied' ? (
                <div className="px-3.5 py-2.5 bg-amber-50/90 border-b border-amber-100 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-amber-900">
                        Izin Notifikasi Diblokir
                      </p>
                      <p className="text-[10px] text-amber-700 leading-snug">
                        Klik ikon gembok di sebelah URL browser &gt; ubah Notifikasi ke "Izinkan"
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckPermission}
                    className="px-2.5 py-1 bg-white hover:bg-amber-100 text-amber-900 text-[10px] font-bold rounded-lg border border-amber-300 shrink-0 transition shadow-2xs cursor-pointer active:scale-95"
                    title="Periksa ulang izin notifikasi browser"
                  >
                    Cek Izin
                  </button>
                </div>
              ) : (
                <div className="px-3.5 py-2.5 bg-[#E6F4EA] border-b border-teal-100 flex items-center justify-between gap-2.5 shrink-0">
                  <div className="text-[11px] text-slate-700 leading-snug min-w-0">
                    <span className="font-bold flex items-center gap-1.5 text-[#00695C]">
                      <BellRing className="w-3.5 h-3.5 text-[#00695C] shrink-0" />
                      Aktifkan Notifikasi Perangkat
                    </span>
                    <span className="text-[10px] text-slate-600 block mt-0.5 truncate">
                      Terima info seketika saat ada absensi atau jurnal siswa
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleEnableNotification}
                    className="px-3 py-1.5 bg-[#00695C] hover:bg-[#004D40] text-white text-[11px] font-bold rounded-xl shrink-0 transition shadow-xs cursor-pointer active:scale-95 flex items-center gap-1"
                  >
                    <Bell className="w-3 h-3" />
                    Aktifkan
                  </button>
                </div>
              )}

              <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="py-10 px-4 text-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                      <Bell className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-slate-700">Belum ada notifikasi baru</p>
                    <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                      Semua pembaruan aktivitas absensi dan tinjauan logbook akan muncul di sini.
                    </p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => handleNotificationClick(n)}
                      className={`p-3 text-xs transition cursor-pointer hover:bg-teal-50/50 flex items-start justify-between gap-2.5 group ${
                        !n.isRead ? 'bg-teal-50/40 font-semibold' : 'text-slate-600'
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              !n.isRead ? 'bg-[#00897B]' : 'bg-transparent'
                            }`}
                          />
                          <span className="font-bold text-slate-900 text-xs truncate">{n.title}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                          {n.message}
                        </p>
                        <span className="text-[9px] text-slate-400 mt-1 block">
                          {new Date(n.createdAt).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteNotif(n.id, e)}
                        className="text-slate-400 hover:text-rose-600 p-1.5 hover:bg-rose-50 rounded-lg transition shrink-0 cursor-pointer opacity-70 group-hover:opacity-100"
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
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200 dark:border-teal-900/40">
          <Link
            href="/profil"
            title="Buka Pengaturan Profil"
            className="flex items-center gap-2 hover:opacity-85 transition"
          >
            <div className="w-8 h-8 rounded-full bg-[#00897B] text-white flex items-center justify-center font-bold text-xs shadow-sm">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="text-left hidden lg:block leading-tight">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{user?.name || 'Pengguna'}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[150px]">@{user?.username || 'user'}</p>
            </div>
          </Link>

          <button
            onClick={logout}
            title="Keluar dari Akun"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-rose-700 dark:hover:text-rose-300 bg-slate-50 dark:bg-[#162623] hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition-colors border border-slate-200 dark:border-teal-900/50 cursor-pointer ml-1"
          >
            <LogOut className="w-3.5 h-3.5 text-rose-500" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
};
