'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import {
  Clock,
  MapPin,
  Save,
  CheckCircle2,
  AlertCircle,
  Copy,
  ChevronDown,
  Navigation,
  ShieldCheck,
  Building2,
  Users,
  Loader2,
  ExternalLink,
  Info,
  Calendar,
  Sliders,
  Phone,
  Trash2,
  Plus,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

// Dynamically import MapPicker with SSR disabled for Leaflet compatibility
const MapPicker = dynamic(
  () => import('@/components/MapPicker').then((m) => m.MapPicker),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-80 bg-slate-100 rounded-2xl flex flex-col items-center justify-center gap-2 text-xs font-semibold text-slate-400 border border-slate-200">
        <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        <span>Memuat Peta Interaktif...</span>
      </div>
    ),
  }
);

interface CompanyItem {
  id: number;
  name: string;
  address: string;
  sector: string;
  checkInTime?: string;
  checkOutTime?: string;
  lateTolerance?: string;
  placements?: any[];
  supervisors?: any[];
}

const ALL_DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export default function AdminPengaturanPage() {
  const { user } = useAuth();
  const [companies, setCompanies] = useState<CompanyItem[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(null);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingPhone, setSavingPhone] = useState(false);

  // Form states
  const [checkInTime, setCheckInTime] = useState('08:00');
  const [checkOutTime, setCheckOutTime] = useState('16:00');
  const [lateTolerance, setLateTolerance] = useState('08:15');
  const [latitude, setLatitude] = useState(-7.782914);
  const [longitude, setLongitude] = useState(110.37521);
  const [radiusMeters, setRadiusMeters] = useState(50);
  const [requireSelfie, setRequireSelfie] = useState(true);
  const [workDays, setWorkDays] = useState<string[]>(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']);
  const [adminPhone, setAdminPhone] = useState(user?.phone || '081392950231');

  // Holidays states
  const [holidays, setHolidays] = useState<any[]>([]);
  const [loadingHolidays, setLoadingHolidays] = useState(false);
  const [holidayName, setHolidayName] = useState('');
  const [holidayDate, setHolidayDate] = useState('');
  const [holidayScope, setHolidayScope] = useState<'GLOBAL' | 'COMPANY'>('GLOBAL');
  const [savingHoliday, setSavingHoliday] = useState(false);
  const [syncingNational, setSyncingNational] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());
  const [selectedHolidayInfo, setSelectedHolidayInfo] = useState<string | null>(null);

  // Placements / Students for selected company
  const [connectedStudents, setConnectedStudents] = useState<any[]>([]);

  // UI status
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [copySourceId, setCopySourceId] = useState<number | null>(null);

  // 0. Fetch Admin Contact immediately on mount
  useEffect(() => {
    api.get('/auth/admin-contact').then((res) => {
      if (res.success && res.data?.phone) {
        setAdminPhone(res.data.phone);
      }
    }).catch(() => {});
  }, []);

  // 1. Fetch Companies List
  useEffect(() => {
    async function loadCompanies() {
      setLoadingCompanies(true);
      try {
        const res = await api.get('/companies');
        if (res.success && Array.isArray(res.data)) {
          setCompanies(res.data);
          if (res.data.length > 0) {
            setSelectedCompanyId(res.data[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load companies:', err);
      } finally {
        setLoadingCompanies(false);
      }
    }
    loadCompanies();
  }, []);

  // 2. Fetch Settings when selectedCompanyId changes
  useEffect(() => {
    async function loadCompanySettings() {
      if (!selectedCompanyId) return;

      setLoadingSettings(true);
      try {
        const res = await api.get(`/settings?companyId=${selectedCompanyId}`);
        if (res.success && res.data) {
          const s = res.data;
          setCheckInTime(s.checkInTime || '08:00');
          setCheckOutTime(s.checkOutTime || '16:00');
          setLateTolerance(s.lateTolerance || '08:15');
          setLatitude(s.latitude ? parseFloat(s.latitude) : -7.782914);
          setLongitude(s.longitude ? parseFloat(s.longitude) : 110.37521);
          setRadiusMeters(s.radiusMeters ? parseInt(s.radiusMeters) : 50);
          setRequireSelfie(s.requireSelfie === true || s.requireSelfie === 'true');
          if (s.admin_phone || s.adminPhone) setAdminPhone(s.admin_phone || s.adminPhone);

          if (s.workDays) {
            const daysArr = typeof s.workDays === 'string' ? s.workDays.split(',') : s.workDays;
            setWorkDays(daysArr);
          } else {
            setWorkDays(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']);
          }

          // Students placed in this company
          if (s.company?.placements) {
            setConnectedStudents(s.company.placements);
          } else {
            setConnectedStudents([]);
          }
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoadingSettings(false);
      }
    }

    loadCompanySettings();
  }, [selectedCompanyId]);

  const handleSaveAdminPhone = async () => {
    if (!adminPhone.trim()) return;
    setSavingPhone(true);
    setFeedback(null);
    try {
      const res = await api.post('/settings', { adminPhone: adminPhone.trim() });
      if (res.success) {
        setFeedback({
          type: 'success',
          text: `Nomor WhatsApp bantuan login "${adminPhone.trim()}" berhasil disimpan ke sistem!`,
        });
      } else {
        setFeedback({
          type: 'error',
          text: res.message || 'Gagal menyimpan nomor WhatsApp bantuan.',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.message || 'Terjadi kesalahan saat menyimpan nomor WhatsApp.',
      });
    } finally {
      setSavingPhone(false);
    }
  };

  const selectedCompany = companies.find((c) => c.id === selectedCompanyId);

  // Toggle Day
  const handleToggleDay = (day: string) => {
    if (workDays.includes(day)) {
      setWorkDays(workDays.filter((d) => d !== day));
    } else {
      setWorkDays([...workDays, day]);
    }
  };

  // Save Settings
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCompanyId) return;

    setSaving(true);
    setFeedback(null);
    try {
      const res = await api.post('/settings', {
        companyId: selectedCompanyId,
        checkInTime,
        checkOutTime,
        lateTolerance,
        latitude,
        longitude,
        radiusMeters,
        requireSelfie,
        workDays,
        adminPhone,
      });

      if (res.success) {
        setFeedback({
          type: 'success',
          text: `Jadwal & titik koordinat geofence untuk "${selectedCompany?.name}" berhasil disimpan!`,
        });
        // Update local company in list
        setCompanies((prev) =>
          prev.map((c) =>
            c.id === selectedCompanyId
              ? { ...c, checkInTime, checkOutTime, lateTolerance }
              : c
          )
        );
      } else {
        setFeedback({
          type: 'error',
          text: res.message || 'Gagal menyimpan konfigurasi.',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.message || 'Terjadi kesalahan saat menyimpan.',
      });
    } finally {
      setSaving(false);
      setTimeout(() => {
        setFeedback(null);
      }, 5000);
    }
  };

  // Copy Settings from another company
  const handleCopySettings = async () => {
    if (!selectedCompanyId || !copySourceId) return;

    setSaving(true);
    setShowCopyModal(false);
    try {
      const res = await api.post('/settings', {
        companyId: selectedCompanyId,
        copyFromCompanyId: copySourceId,
      });

      if (res.success) {
        setFeedback({
          type: 'success',
          text: 'Jadwal presensi berhasil disalin dari perusahaan terpilih!',
        });
        // Reload current company settings
        const freshRes = await api.get(`/settings?companyId=${selectedCompanyId}`);
        if (freshRes.success && freshRes.data) {
          const s = freshRes.data;
          setCheckInTime(s.checkInTime || '08:00');
          setCheckOutTime(s.checkOutTime || '16:00');
          setLateTolerance(s.lateTolerance || '08:15');
          setLatitude(s.latitude ? parseFloat(s.latitude) : -7.782914);
          setLongitude(s.longitude ? parseFloat(s.longitude) : 110.37521);
          setRadiusMeters(s.radiusMeters ? parseInt(s.radiusMeters) : 50);
          setRequireSelfie(s.requireSelfie === true || s.requireSelfie === 'true');
        }
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.message || 'Gagal menyalin pengaturan.',
      });
    } finally {
      setSaving(false);
    }
  };

  const loadHolidays = async () => {
    setLoadingHolidays(true);
    try {
      const res = await api.get('/holidays');
      if (res.success && Array.isArray(res.data)) {
        setHolidays(res.data);
      }
    } catch (err) {
      console.error('Failed to load holidays:', err);
    } finally {
      setLoadingHolidays(false);
    }
  };

  useEffect(() => {
    loadHolidays();
  }, []);

  const handleAddHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!holidayName.trim() || !holidayDate) return;
    setSavingHoliday(true);
    try {
      const res = await api.post('/holidays', {
        name: holidayName.trim(),
        date: holidayDate,
        companyId: holidayScope === 'COMPANY' ? selectedCompanyId : null,
      });
      if (res.success) {
        setHolidayName('');
        setHolidayDate('');
        loadHolidays();
        setFeedback({
          type: 'success',
          text: `Hari libur "${holidayName.trim()}" berhasil ditambahkan ke kalender!`,
        });
      } else {
        setFeedback({
          type: 'error',
          text: res.message || 'Gagal menambahkan hari libur.',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.message || 'Terjadi kesalahan saat menambah hari libur.',
      });
    } finally {
      setSavingHoliday(false);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const handleDeleteHoliday = async (id: string, name: string) => {
    if (!confirm(`Hapus hari libur "${name}" dari kalender?`)) return;
    try {
      const res = await api.delete(`/holidays/${id}`);
      if (res.success) {
        loadHolidays();
        setFeedback({
          type: 'success',
          text: 'Hari libur berhasil dihapus dari kalender.',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.message || 'Gagal menghapus hari libur.',
      });
    } finally {
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleSyncNationalHolidays = async () => {
    setSyncingNational(true);
    try {
      const res = await api.post('/holidays/sync-national');
      if (res.success) {
        loadHolidays();
        setFeedback({
          type: 'success',
          text: res.message || 'Hari libur nasional berhasil disinkronkan ke kalender!',
        });
      } else {
        setFeedback({
          type: 'error',
          text: res.message || 'Gagal menyinkronkan libur nasional.',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.message || 'Terjadi kesalahan saat menyinkronkan libur nasional.',
      });
    } finally {
      setSyncingNational(false);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const prevMonth = () => {
    setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1));
    setSelectedHolidayInfo(null);
  };

  const nextMonth = () => {
    setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1));
    setSelectedHolidayInfo(null);
  };

  const calendarDays = React.useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    // Monday as index 0:
    const startDayIndex = (firstDayOfMonth.getDay() + 6) % 7;
    const totalDays = lastDayOfMonth.getDate();

    const days: Array<{
      dateStr: string;
      dayNum: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      isSunday: boolean;
      isOffDay: boolean;
      holiday: any | null;
    }> = [];

    // Leading days from previous month
    const prevMonthLastDate = new Date(year, month, 0).getDate();
    for (let i = startDayIndex - 1; i >= 0; i--) {
      const prevDateNum = prevMonthLastDate - i;
      const prevDate = new Date(year, month - 1, prevDateNum);
      const dateStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}-${String(prevDateNum).padStart(2, '0')}`;
      days.push({
        dateStr,
        dayNum: prevDateNum,
        isCurrentMonth: false,
        isToday: false,
        isSunday: prevDate.getDay() === 0,
        isOffDay: true,
        holiday: null,
      });
    }

    const todayYMD = new Date().toISOString().slice(0, 10);

    // Current month days
    for (let d = 1; d <= totalDays; d++) {
      const dateObj = new Date(year, month, d);
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isToday = dateStr === todayYMD;
      const isSunday = dateObj.getDay() === 0;

      const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const dayName = dayNames[dateObj.getDay()];
      const isOffDay = !workDays.includes(dayName);

      // Find matching holiday
      const matchingHoliday = holidays.find(
        (h) =>
          h.date === dateStr &&
          (h.companyId === null || h.companyId === undefined || h.companyId === selectedCompanyId)
      );

      days.push({
        dateStr,
        dayNum: d,
        isCurrentMonth: true,
        isToday,
        isSunday,
        isOffDay,
        holiday: matchingHoliday || null,
      });
    }

    return days;
  }, [calendarMonth, holidays, selectedCompanyId, workDays]);

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Clock className="w-6 h-6 text-[#00695C]" />
              Pengaturan Presensi & Lokasi
            </h1>
          </div>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setShowCopyModal(true)}
              disabled={companies.length <= 1}
              className="flex-1 sm:flex-none justify-center px-3.5 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Copy className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Salin Jadwal</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !selectedCompanyId}
              className="flex-1 sm:flex-none justify-center px-4 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 cursor-pointer active:scale-95 disabled:opacity-60 whitespace-nowrap"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>Simpan Pengaturan</span>
            </button>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2.5 border shadow-xs animate-in fade-in duration-200 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Selected Company Bar with Dropdown */}
        <div className="bg-white p-4.5 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-[#00695C] flex items-center justify-center shrink-0 border border-teal-100">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                PERUSAHAAN MITRA TERPILIH:
              </span>
              <h2 className="text-base font-black text-slate-900 leading-tight">
                {selectedCompany?.name || 'Pilih Perusahaan Mitra'}
              </h2>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>{selectedCompany?.address || 'Alamat belum diatur'}</span>
                {selectedCompany?.sector && (
                  <span className="text-slate-400">• Bidang: {selectedCompany.sector}</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <select
                value={selectedCompanyId || ''}
                onChange={(e) => setSelectedCompanyId(Number(e.target.value))}
                disabled={loadingCompanies}
                className="appearance-none px-4 py-2.5 pr-9 bg-slate-50 border border-slate-300 hover:border-slate-400 focus:border-teal-600 rounded-xl text-xs font-bold text-slate-800 cursor-pointer focus:outline-hidden transition shadow-xs"
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.placements?.length || 0} Siswa)
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Main Two Columns Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left Column: Shift Kerja & Pengaturan Jam */}
          <div className="space-y-6">
            {/* Box 1: Shift Kerja */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                    Konfigurasi Jam Presensi Mitra
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Berlaku untuk seluruh siswa yang ditempatkan pada {selectedCompany?.name}.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#E6F4EA] text-[#00695C] border border-emerald-200 uppercase whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                  {selectedCompany?.name?.split(' ')[0] || 'DUDI'} AKTIF
                </span>
              </div>

              {/* Jam Masuk & Pulang */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Jam Masuk (Clock-In)
                  </label>
                  <input
                    type="time"
                    value={checkInTime}
                    onChange={(e) => setCheckInTime(e.target.value)}
                    className="w-full text-base font-black font-mono bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-900 focus:outline-hidden focus:border-teal-600 transition"
                  />
                  <span className="text-[10px] text-slate-400 block mt-1">
                    Waktu normal masuk kantor/lapangan
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Jam Pulang (Clock-Out)
                  </label>
                  <input
                    type="time"
                    value={checkOutTime}
                    onChange={(e) => setCheckOutTime(e.target.value)}
                    className="w-full text-base font-black font-mono bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-900 focus:outline-hidden focus:border-teal-600 transition"
                  />
                  <span className="text-[10px] text-slate-400 block mt-1">
                    Bisa absen pulang setelah jam ini
                  </span>
                </div>
              </div>

              {/* Toleransi Keterlambatan */}
              <div className="p-3.5 bg-amber-50/70 border border-amber-200/80 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-amber-900 block">Batas Toleransi Keterlambatan</span>
                  <span className="text-[10px] text-amber-700">
                    Lewat jam ini, status presensi siswa otomatis tercatat sebagai <b>TERLAMBAT</b>.
                  </span>
                </div>
                <input
                  type="time"
                  value={lateTolerance}
                  onChange={(e) => setLateTolerance(e.target.value)}
                  className="w-28 text-sm font-black font-mono text-amber-950 px-2.5 py-1 bg-white rounded-xl border border-amber-300 focus:outline-hidden text-center"
                />
              </div>

              {/* Hari Kerja Aktif */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Hari Kerja Aktif ({workDays.length} Hari Kerja):
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {ALL_DAYS.map((day) => {
                    const isActive = workDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleToggleDay(day)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                          isActive
                            ? 'bg-[#E6F4EA] text-[#00695C] border border-emerald-300 shadow-xs'
                            : 'bg-slate-100 text-slate-400 border border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {day} {isActive ? '✓' : '(Off)'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Keamanan & Validasi Selfie */}
              <div className="pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requireSelfie}
                    onChange={(e) => setRequireSelfie(e.target.checked)}
                    className="w-4 h-4 text-teal-700 rounded border-slate-300 focus:ring-teal-600 accent-[#00695C] cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      Wajib Foto Selfie Kamera Depan & Validasi Lokasi
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      Mencegah titip absen dan memastikan siswa benar-benar berada di lokasi fisik mitra.
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Box: Kalender Hari Libur & Tanggal Merah */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-rose-600" />
                    Kalender Hari Libur &amp; Tanggal Merah
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Siswa tidak akan dianggap Alpa pada tanggal merah nasional atau saat diliburkan khusus oleh DUDI.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={syncingNational}
                    onClick={handleSyncNationalHolidays}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50 active:scale-95"
                    title="Tarik seluruh tanggal merah resmi Indonesia secara otomatis (1-Klik)"
                  >
                    {syncingNational ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                    )}
                    Tarik Libur Nasional Otomatis
                  </button>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-rose-100 text-rose-800 border border-rose-200">
                    {holidays.length} Libur
                  </span>
                </div>
              </div>

              {/* Interactive Visual Mini Calendar with TANGGAL MERAH */}
              <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                    <span>Kalender ({calendarMonth.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })})</span>
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={prevMonth}
                      className="p-1 hover:bg-slate-200 rounded-lg text-slate-600 transition cursor-pointer"
                      title="Bulan Sebelumnya"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextMonth}
                      className="p-1 hover:bg-slate-200 rounded-lg text-slate-600 transition cursor-pointer"
                      title="Bulan Selanjutnya"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Grid 7 days */}
                <div className="grid grid-cols-7 gap-1 text-center">
                  {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((dayName, idx) => (
                    <div
                      key={dayName}
                      className={`text-[10px] font-bold py-1 ${
                        idx === 6 ? 'text-rose-600' : 'text-slate-500'
                      }`}
                    >
                      {dayName}
                    </div>
                  ))}

                  {calendarDays.map((d, i) => {
                    const hasHoliday = !!d.holiday;

                    return (
                      <div
                        key={i}
                        onClick={() => {
                          if (d.holiday) {
                            setSelectedHolidayInfo(`${d.dateStr}: ${d.holiday.name} (${d.holiday.companyName || 'Libur Nasional'})`);
                          } else {
                            setSelectedHolidayInfo(null);
                          }
                        }}
                        title={d.holiday ? `🔴 ${d.holiday.name} (${d.dateStr})` : d.dateStr}
                        className={`h-8 flex flex-col items-center justify-center rounded-xl text-xs transition cursor-pointer relative ${
                          !d.isCurrentMonth
                            ? 'text-slate-300 opacity-40'
                            : hasHoliday
                            ? 'bg-rose-500 text-white font-black shadow-xs ring-2 ring-rose-300'
                            : d.isToday
                            ? 'bg-teal-50 text-teal-800 font-black ring-2 ring-teal-500'
                            : d.isSunday
                            ? 'text-rose-600 font-bold hover:bg-slate-100'
                            : d.isOffDay
                            ? 'text-slate-400 bg-slate-100/50'
                            : 'text-slate-800 font-semibold hover:bg-slate-100'
                        }`}
                      >
                        <span className="leading-none">{d.dayNum}</span>
                        {hasHoliday && (
                          <span className="w-1 h-1 bg-white rounded-full mt-0.5"></span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Legend & Selected Info */}
                <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 font-medium">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-rose-700 font-bold">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block shadow-2xs"></span> Tanggal Merah (Libur)
                    </span>
                    <span className="flex items-center gap-1 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-200 inline-block"></span> Hari Kerja
                    </span>
                  </div>
                  {selectedHolidayInfo && (
                    <span className="text-rose-800 font-bold bg-rose-100 px-2.5 py-0.5 rounded-lg border border-rose-200 shadow-2xs">
                      {selectedHolidayInfo}
                    </span>
                  )}
                </div>
              </div>

              {/* Form Tambah Hari Libur */}
              <form onSubmit={handleAddHoliday} className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-2.5">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  + Tambah Tanggal Libur Baru Manual:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Tanggal Libur</label>
                    <input
                      type="date"
                      required
                      value={holidayDate}
                      onChange={(e) => setHolidayDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Cakupan Libur</label>
                    <select
                      value={holidayScope}
                      onChange={(e) => setHolidayScope(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 cursor-pointer"
                    >
                      <option value="GLOBAL">Semua DUDI (Libur Nasional / Sekolah)</option>
                      {selectedCompany && (
                        <option value="COMPANY">Khusus {selectedCompany.name}</option>
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-0.5">Keterangan / Alasan Libur</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={holidayName}
                      onChange={(e) => setHolidayName(e.target.value)}
                      placeholder="mis: HUT Kemerdekaan RI, Cuti Bersama, Maintenance Kantor..."
                      className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 font-medium"
                    />
                    <button
                      type="submit"
                      disabled={savingHoliday || !holidayName.trim() || !holidayDate}
                      className="px-3.5 py-1.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-xs cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      {savingHoliday ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                      Simpan
                    </button>
                  </div>
                </div>
              </form>

              {/* Daftar Hari Libur Terdaftar */}
              <div className="space-y-1.5 max-h-64 overflow-y-auto">
                {loadingHolidays ? (
                  <div className="py-6 text-center text-slate-400 text-xs">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-1 text-teal-600" />
                    Memuat kalender libur...
                  </div>
                ) : holidays.length === 0 ? (
                  <div className="py-6 text-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                    <p className="text-xs font-bold text-slate-600">Belum ada hari libur yang didaftarkan.</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Klik tombol <b>Tarik Libur Nasional Otomatis</b> di atas untuk memasukkan seluruh tanggal merah sekaligus.
                    </p>
                  </div>
                ) : (
                  holidays.map((h) => {
                    const d = new Date(h.date);
                    const formattedDate = d.toLocaleDateString('id-ID', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    });
                    const isGlobal = h.companyId === null || h.companyId === undefined;

                    return (
                      <div
                        key={h.id}
                        className="p-2.5 bg-rose-50/40 hover:bg-rose-50/80 rounded-xl border border-rose-200/80 flex items-center justify-between gap-2 transition"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-white border-2 border-rose-300 text-rose-700 flex flex-col items-center justify-center shrink-0 shadow-2xs">
                            <span className="text-[8px] font-black text-rose-600 uppercase leading-none">
                              {d.toLocaleDateString('id-ID', { month: 'short' })}
                            </span>
                            <span className="text-xs font-black font-mono leading-tight">
                              {d.getDate()}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate leading-tight flex items-center gap-1.5">
                              <span>{h.name}</span>
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-rose-100 text-rose-700 border border-rose-200">
                                🔴 Merah
                              </span>
                            </p>
                            <p className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                              <span>{formattedDate}</span>
                              <span>•</span>
                              <span
                                className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                                  isGlobal
                                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                }`}
                              >
                                {isGlobal ? 'Libur Nasional' : h.companyName || 'Khusus DUDI'}
                              </span>
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteHoliday(h.id, h.name)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer shrink-0"
                          title="Hapus Hari Libur Ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Box 2: Siswa Terikat Jadwal DUDI */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#00695C]" />
                    Siswa Terikat Jadwal Presensi ({connectedStudents.length} Siswa)
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    Siswa aktif yang ditempatkan pada {selectedCompany?.name}.
                  </p>
                </div>
              </div>

              {connectedStudents.length === 0 ? (
                <div className="py-8 text-center text-slate-400 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
                  <Users className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
                  <p className="text-xs font-bold text-slate-700">Belum ada siswa terhubung jadwal ini.</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Lakukan penempatan siswa di menu &ldquo;Penempatan PKL&rdquo; untuk menghubungkan presensi.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
                  {connectedStudents.map((placement: any) => (
                    <div
                      key={placement.id}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                          {placement.student?.user?.name?.[0] || 'S'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 leading-tight">
                            {placement.student?.user?.name}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            NIS: {placement.student?.nis || '-'} • Kelas: {placement.student?.className || '-'}
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {placement.division || 'Magang Aktif'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Box 3: Kontak Bantuan Kendala Masuk (WhatsApp Helpdesk) */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-[#00695C]" />
                    Pusat Bantuan & Kendala Masuk (WhatsApp)
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    Nomor WhatsApp ini otomatis terhubung ke tombol bantuan di halaman Login jika siswa/guru mengalami kendala masuk.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nomor WhatsApp Administrator
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={adminPhone}
                      onChange={(e) => setAdminPhone(e.target.value)}
                      placeholder={user?.phone || '081392950231'}
                      className="w-full pl-9 pr-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 font-mono"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={savingPhone || !adminPhone.trim()}
                    onClick={handleSaveAdminPhone}
                    className="px-3.5 py-2 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50 shrink-0"
                    title="Simpan nomor WhatsApp bantuan langsung"
                  >
                    {savingPhone ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    <span>Simpan WA</span>
                  </button>
                </div>
                <div className="mt-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Pratinjau link Login:</span>
                  <a
                    href={`https://wa.me/${(adminPhone || user?.phone || '081392950231').replace(/^0/, '62').replace(/\D/g, '')}?text=${encodeURIComponent('Halo Admin, saya mengalami kendala masuk ke sistem PKL.')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-[#00695C] hover:underline flex items-center gap-1 font-mono"
                  >
                    wa.me/{(adminPhone || user?.phone || '081392950231').replace(/^0/, '62').replace(/\D/g, '')} <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: PETA INTERAKTIF & Titik Geofence (Point 3) */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-rose-500" />
                    Peta Titik Kumpul & Radius Geofence
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Klik atau geser pin di peta untuk menetapkan titik lokasi presensi siswa.
                  </p>
                </div>
              </div>

              {/* Leaflet Map Picker Component */}
              <MapPicker
                latitude={latitude}
                longitude={longitude}
                radiusMeters={radiusMeters}
                locationName={selectedCompany?.name || 'Titik Presensi'}
                onChangeLocation={(newLat, newLng) => {
                  setLatitude(newLat);
                  setLongitude(newLng);
                }}
              />

              {/* Koordinat Numerical Input */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Latitude Koordinat:
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={latitude}
                    onChange={(e) => setLatitude(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-hidden focus:border-teal-600 transition"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Longitude Koordinat:
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={longitude}
                    onChange={(e) => setLongitude(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 focus:outline-hidden focus:border-teal-600 transition"
                  />
                </div>
              </div>

              {/* Pilihan Radius Geofence */}
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-2">
                  Radius Geofence Presensi:
                </label>
                <div className="grid grid-cols-4 gap-2 text-xs">
                  {[25, 50, 100, 200].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRadiusMeters(r)}
                      className={`p-2 rounded-2xl border text-center font-bold transition cursor-pointer ${
                        radiusMeters === r
                          ? 'bg-teal-50 border-[#00897B] text-[#00695C] ring-2 ring-teal-600/20'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {r} Meter
                      <span className="text-[9px] text-slate-400 block font-normal">
                        {r <= 25 ? 'Ruangan' : r === 50 ? 'Gedung' : r === 100 ? 'Area Parkir' : 'Kawasan Luas'}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Slider Radius */}
                <div className="mt-3 p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-3">
                  <Sliders className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="range"
                    min="10"
                    max="500"
                    step="5"
                    value={radiusMeters}
                    onChange={(e) => setRadiusMeters(Number(e.target.value))}
                    className="flex-1 accent-[#00695C] cursor-pointer"
                  />
                  <span className="text-xs font-mono font-black text-slate-800 w-16 text-right">
                    {radiusMeters} m
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Strip: Daftar Semua Mitra DUDI */}
        <div className="bg-white p-4.5 rounded-3xl border border-slate-200 shadow-xs space-y-2.5">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            STATUS JADWAL PERUSAHAAN MITRA LAINNYA (DUDI REKANAN):
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {companies.map((c) => {
              const isSelected = c.id === selectedCompanyId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCompanyId(c.id)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-teal-50 border border-teal-300 text-[#00695C] ring-2 ring-teal-600/20 shadow-xs'
                      : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isSelected ? 'bg-teal-600' : 'bg-slate-300'
                    }`}
                  ></span>
                  <span>{c.name}</span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    ({c.checkInTime || '08:00'} - {c.checkOutTime || '16:00'})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Salin Jadwal */}
        {showCopyModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95 duration-150">
              <div>
                <h3 className="text-base font-black text-slate-900">Salin Jadwal dari Mitra Lain</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Pilih mitra sumber untuk menyalin jam kerja dan radius geofence ke{' '}
                  <b>{selectedCompany?.name}</b>:
                </p>
              </div>

              <select
                value={copySourceId || ''}
                onChange={(e) => setCopySourceId(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800"
              >
                <option value="">-- Pilih Perusahaan Sumber --</option>
                {companies
                  .filter((c) => c.id !== selectedCompanyId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.checkInTime || '08:00'} - {c.checkOutTime || '16:00'})
                    </option>
                  ))}
              </select>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCopyModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleCopySettings}
                  disabled={!copySourceId}
                  className="px-4 py-2 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-50"
                >
                  Terapkan Salinan
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
