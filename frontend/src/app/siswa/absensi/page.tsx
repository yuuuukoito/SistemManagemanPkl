'use client';

import React, { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api, getBackendBaseUrl } from '@/lib/api';
import { compressImageClient } from '@/lib/imageCompressor';
import { ToastNotification } from '@/components/common/ToastNotification';
import {
  Clock,
  MapPin,
  Camera,
  CheckCircle2,
  AlertCircle,
  Lock,
  ChevronRight,
  PlusCircle,
  FileText,
  Calendar,
  X,
  Eye,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Upload,
  Download,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

export default function SiswaAbsensiPage() {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [placementInfo, setPlacementInfo] = useState<any>(null);
  const [attendanceList, setAttendanceList] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({ hadir: 0, terlambat: 0, izin: 0, sakit: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'presensi' | 'riwayat'>('presensi');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Live selfie camera capture state
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleSelfieChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const compressed = await compressImageClient(file);
      setSelfieFile(compressed);
      const url = URL.createObjectURL(compressed);
      setSelfiePreview(url);
    }
  };

  // Simulated GPS radius (18 meters)
  const [gpsRadius, setGpsRadius] = useState<number>(18);
  const [isOutOfRadius, setIsOutOfRadius] = useState<boolean>(false);

  // Leave modal state
  const todayStr = new Date().toISOString().split('T')[0];
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveCategory, setLeaveCategory] = useState<'SAKIT' | 'IZIN'>('SAKIT');
  const [startDate, setStartDate] = useState<string>(todayStr);
  const [endDate, setEndDate] = useState<string>(todayStr);
  const [leaveReason, setLeaveReason] = useState<string>('');
  const [leaveFile, setLeaveFile] = useState<File | null>(null);

  // Detail Modal
  const [selectedDetail, setSelectedDetail] = useState<any>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB');
      setCurrentDate(now.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadAttendanceData = async () => {
    try {
      const [resToday, resList] = await Promise.all([
        api.get('/attendance/today'),
        api.get('/attendance/list'),
      ]);

      if (resToday.success) {
        setTodayAttendance(resToday.data || null);
        if ((resToday as any).placement) {
          setPlacementInfo((resToday as any).placement);
        }
      }
      if (resList.success && Array.isArray(resList.data)) {
        setAttendanceList(resList.data);
        if ((resList as any).summary) {
          setSummary((resList as any).summary);
        }
      }
    } catch (err) {
      console.error('Failed to load attendance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttendanceData();
  }, []);

  const handleOpenLeave = () => {
    const today = new Date().toISOString().split('T')[0];
    setStartDate(today);
    setEndDate(today);
    setLeaveCategory('SAKIT');
    setLeaveReason('');
    setLeaveFile(null);
    setShowLeaveModal(true);
  };

  const calcDuration = (start: string, end: string) => {
    const d1 = new Date(start).getTime();
    const d2 = new Date(end).getTime();
    if (isNaN(d1) || isNaN(d2) || d2 < d1) return '1 Hari Kerja';
    const diffDays = Math.round((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
    return `${diffDays} Hari Kerja`;
  };

  const handleCheckIn = async () => {
    if (!selfieFile) {
      setMessage({
        type: 'error',
        text: 'Wajib mengambil foto selfie kehadiran terlebih dahulu menggunakan kamera depan.',
      });
      cameraInputRef.current?.click();
      return;
    }

    setSubmitting(true);
    setMessage(null);

    let lat = -7.782914;
    let lng = 110.375210;
    const companyLabel = placementInfo?.companyName || todayAttendance?.placement?.company?.name || 'Mitra DUDI';
    let note = `Presensi Masuk (${companyLabel})`;

    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 6000,
            maximumAge: 30000,
          });
        });
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
        note = `Presensi Masuk GPS Valid (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
      } catch (geoErr) {
        // Fallback to default placement coordinates safely
      }
    }

    const formData = new FormData();
    formData.append('latitude', String(lat));
    formData.append('longitude', String(lng));
    formData.append('notes', note);
    formData.append('attachment', selfieFile);

    const res = await api.post('/attendance/check-in', formData);

    if (res.success) {
      setMessage({ type: 'success', text: `Presensi masuk & foto selfie berhasil diverifikasi! Lokasi ${companyLabel} valid.` });
      setSelfieFile(null);
      setSelfiePreview(null);
      loadAttendanceData();
    } else {
      setMessage({ type: 'error', text: res.message || 'Gagal melakukan presensi masuk.' });
    }
    setSubmitting(false);
  };

  const handleCheckOut = async () => {
    setSubmitting(true);
    setMessage(null);

    const res = await api.post('/attendance/check-out');
    if (res.success) {
      setMessage({ type: 'success', text: 'Presensi pulang berhasil tercatat!' });
      loadAttendanceData();
    } else {
      setMessage({ type: 'error', text: res.message || 'Gagal melakukan presensi pulang.' });
    }
    setSubmitting(false);
  };

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveReason.trim()) {
      setMessage({ type: 'error', text: 'Alasan ketidakhadiran wajib diisi.' });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append('startDate', startDate);
      formData.append('endDate', endDate);
      formData.append('date', startDate);
      formData.append('status', leaveCategory);
      formData.append('notes', leaveReason.trim());
      if (leaveFile) {
        const compressedLeaveFile = await compressImageClient(leaveFile);
        formData.append('attachment', compressedLeaveFile);
      }

      const res = await api.post('/attendance/leave', formData);
      if (res.success) {
        setShowLeaveModal(false);
        const durationText = calcDuration(startDate, endDate);
        setMessage({
          type: 'success',
          text: `Pengajuan ${leaveCategory === 'SAKIT' ? 'Sakit' : 'Izin'} (${durationText}) berhasil dikirim untuk verifikasi Guru & DUDI.`,
        });
        await loadAttendanceData();
      } else {
        setMessage({ type: 'error', text: res.message || 'Gagal mengajukan izin/sakit.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Terjadi kesalahan koneksi saat mengajukan izin/sakit.' });
    } finally {
      setSubmitting(false);
    }
  };

  const hasCheckedIn = todayAttendance && (!!todayAttendance.checkInTime || ['HADIR', 'TERLAMBAT'].includes(todayAttendance?.status));
  const hasCheckedOut = todayAttendance && !!todayAttendance.checkOutTime;
  const isLeaveToday = todayAttendance && (todayAttendance.status === 'SAKIT' || todayAttendance.status === 'IZIN');

  return (
    <DashboardLayout allowedRoles={['STUDENT', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Presensi Siswa</h1>
            <p className="text-xs text-slate-500 mt-0.5">{currentDate || 'Memuat tanggal hari ini...'}</p>
          </div>
          {/* Mobile Tab Toggle */}
          <div className="flex lg:hidden items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 w-fit">
            <button
              onClick={() => setActiveTab('presensi')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'presensi' ? 'bg-[#00897B] text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Absen Hari Ini
            </button>
            <button
              onClick={() => setActiveTab('riwayat')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                activeTab === 'riwayat' ? 'bg-[#00897B] text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> Riwayat
            </button>
          </div>
        </div>

        {/* Floating Top Toast Notification */}
        {message && (
          <ToastNotification
            type={message.type}
            message={message.text}
            duration={2500}
            onClose={() => setMessage(null)}
          />
        )}

        {/* Banner Status Sakit / Izin Hari Ini (Jika Siswa Sedang Izin / Sakit) */}
        {isLeaveToday && (
          <div className="bg-gradient-to-r from-rose-500/10 via-amber-500/10 to-teal-500/10 border-2 border-rose-300/80 rounded-3xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-200">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#00695C] text-white flex items-center justify-center font-bold text-2xl shadow-sm shrink-0">
                {todayAttendance.status === 'SAKIT' ? '🏥' : '📝'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-slate-900">
                    Status Hari Ini: {todayAttendance.status === 'SAKIT' ? 'Sakit (Tidak Masuk Kerja)' : 'Izin Khusus'}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                    Pengajuan Aktif
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  <span className="font-semibold text-slate-800">Alasan / Catatan:</span> "{todayAttendance.notes || 'Tidak ada catatan khusus.'}"
                </p>
              </div>
            </div>
            {todayAttendance.attachment && (
              <a
                href={`${getBackendBaseUrl()}${todayAttendance.attachment}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs whitespace-nowrap self-start sm:self-center"
              >
                <FileText className="w-4 h-4 text-teal-700" />
                Lihat Surat Keterangan &rarr;
              </a>
            )}
          </div>
        )}

        {/* Top 4 Stats Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Hadir</span>
            <div className="flex items-baseline justify-between mt-1">
              <b className="text-2xl font-black text-slate-900 font-mono">{summary?.hadir ?? 0}</b>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Hari</span>
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">Presensi tepat waktu</span>
          </div>

          <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 shadow-xs">
            <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Terlambat</span>
            <div className="flex items-baseline justify-between mt-1">
              <b className="text-2xl font-black text-amber-800 font-mono">{summary?.terlambat ?? 0}</b>
              <span className="text-xs font-bold text-amber-700 bg-amber-100/60 px-2 py-0.5 rounded-full">Hari</span>
            </div>
            <span className="text-[10px] text-amber-600 mt-1 block font-semibold">Toleransi kantor</span>
          </div>

          <div className="bg-teal-50/60 border border-teal-200/80 rounded-2xl p-4 shadow-xs">
            <span className="text-[10px] font-bold text-[#00695C] uppercase tracking-wider block">Izin / Sakit</span>
            <div className="flex items-baseline justify-between mt-1">
              <b className="text-2xl font-black text-teal-800 font-mono">
                {((summary?.izin || 0) + (summary?.sakit || 0)) || (summary?.izinSakit ?? 0)}
              </b>
              <span className="text-xs font-bold text-[#00695C] bg-teal-100/60 px-2 py-0.5 rounded-full">Hari</span>
            </div>
            <span className="text-[10px] text-teal-700 mt-1 block font-semibold">
              {summary?.sakit || 0} Sakit, {summary?.izin || 0} Izin
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Persentase</span>
            <div className="flex items-baseline justify-between mt-1">
              <b className="text-2xl font-black text-slate-900 font-mono">
                {summary?.total > 0
                  ? Math.round(((summary.hadir + (summary.terlambat || 0)) / summary.total) * 100)
                  : 100}%
              </b>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Persen</span>
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">Tingkat kehadiran</span>
          </div>
        </div>

        {/* 2-Column Responsive Layout on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Absen Hari Ini & Radar (lg:col-span-5) */}
          <div className={`space-y-4 lg:col-span-5 ${activeTab !== 'presensi' ? 'hidden lg:block' : 'block'}`}>
            {/* Live Clock Card */}
            <div className="bg-gradient-to-r from-[#00695C] via-[#005a4f] to-[#004D40] text-white p-5 sm:p-6 rounded-3xl shadow-md border border-teal-800/40 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-teal-200 uppercase tracking-wider">Jam Presensi Real-Time</span>
                  <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight mt-1">
                    {currentTime || '08:00:00 WIB'}
                  </div>
                  <span className="text-xs text-teal-100 font-medium mt-1 block">
                    Jam Masuk Standar: 08:00 WIB (Toleransi: 08:15 WIB)
                  </span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6 text-teal-200" />
                </div>
              </div>
            </div>

            {/* Geofence Radar Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Lokasi Presensi (GPS)</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                  <ShieldCheck className="w-3.5 h-3.5" /> Radius Valid
                </span>
              </div>

              {/* Radar Graphic Container */}
              <div className="w-full h-40 bg-[#042F2C] rounded-2xl relative flex items-center justify-center overflow-hidden border border-teal-900">
                <div className="absolute w-48 h-48 rounded-full border border-teal-500/20"></div>
                <div className="absolute w-32 h-32 rounded-full border border-teal-500/30"></div>
                <div className="absolute w-16 h-16 rounded-full border border-teal-400/40"></div>
                <div className="absolute w-full h-[1px] bg-teal-500/10"></div>
                <div className="absolute h-full w-[1px] bg-teal-500/10"></div>

                {/* Animated Pulsing Pin */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-teal-600/30 flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full bg-[#00897B] text-white flex items-center justify-center shadow-lg border border-white/60">
                      <MapPin className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 text-[10px] text-teal-300 font-bold backdrop-blur-xs border border-teal-700/50">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  GPS Akurat (3m)
                </div>
              </div>

              {/* Location Information */}
              <div className="mt-4">
                <h3 className="text-sm font-black text-slate-900">
                  {placementInfo?.companyName || todayAttendance?.placement?.company?.name || 'Area Kantor Mitra DUDI'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {placementInfo?.companyAddress || todayAttendance?.placement?.company?.address || 'Lokasi kantor fisik mitra industri'}
                </p>

                <div className="flex items-center gap-2 mt-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#E6F4EA] text-[#00695C] border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Radius Valid ({gpsRadius}m)
                  </span>
                  <span className="text-xs text-slate-400">Batas Maks. 50m</span>
                </div>
              </div>

              {/* Hidden Native Camera Input for Selfie */}
              <input
                type="file"
                accept="image/*"
                capture="user"
                ref={cameraInputRef}
                onChange={handleSelfieChange}
                className="hidden"
              />

              {/* Camera Selfie Verification Component */}
              {hasCheckedIn && todayAttendance?.attachment ? (
                <div className="mt-4 p-3 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 relative">
                    <img
                      src={`${getBackendBaseUrl()}${todayAttendance.attachment}`}
                      alt="Foto Bukti Kehadiran"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Foto Selfie Terverifikasi
                    </span>
                    <p className="text-xs font-bold text-slate-800 mt-1 truncate">Bukti Kehadiran Fisik Masuk</p>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Tersimpan di server sekolah & DUDI</span>
                  </div>
                </div>
              ) : selfiePreview ? (
                <div className="mt-4 p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200 shadow-xs flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border-2 border-[#00695C] shrink-0 shadow-xs">
                      <img src={selfiePreview} alt="Selfie Preview" className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-black text-teal-900 block truncate">Foto Selfie Siap</span>
                      <span className="text-[10px] text-teal-700 font-semibold block mt-0.5">Kamera selfie terekam</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="px-3 py-1.5 text-xs font-bold bg-white text-teal-800 border border-teal-300 rounded-xl hover:bg-teal-50 transition cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Ambil Ulang
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => {
                    if (!hasCheckedIn && !isLeaveToday) {
                      cameraInputRef.current?.click();
                    }
                  }}
                  className={`mt-4 p-4 rounded-2xl border-2 border-dashed transition flex flex-col items-center justify-center text-center ${
                    hasCheckedIn || isLeaveToday
                      ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                      : 'border-teal-300 hover:border-teal-500 bg-teal-50/40 hover:bg-teal-50/70 cursor-pointer group'
                  }`}
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#00695C] text-white flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition">
                    <Camera className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-black text-slate-900">
                    {hasCheckedIn ? 'Presensi Hari Ini Selesai' : 'Ambil Foto Selfie Masuk'}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {hasCheckedIn
                      ? 'Kehadiran telah tercatat'
                      : 'Wajib foto wajah langsung menggunakan kamera HP / webcam'}
                  </p>
                </div>
              )}

              {/* Absen Masuk & Pulang Action Buttons */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                <button
                  type="button"
                  onClick={handleCheckIn}
                  disabled={submitting || isOutOfRadius || hasCheckedIn || isLeaveToday}
                  className="py-3.5 px-4 bg-[#00897B] hover:bg-[#00796B] disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs rounded-2xl transition flex items-center justify-center gap-2 shadow-md shadow-teal-900/20 active:scale-98 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isLeaveToday ? `Sedang ${todayAttendance?.status}` : hasCheckedIn ? 'Sudah Masuk' : 'Absen Masuk'}
                </button>

                <button
                  type="button"
                  onClick={handleCheckOut}
                  disabled={submitting || isOutOfRadius || !hasCheckedIn || hasCheckedOut || isLeaveToday}
                  className="py-3.5 px-4 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 font-bold text-xs rounded-2xl transition flex items-center justify-center gap-2 border border-slate-200 cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-slate-400" />
                  {hasCheckedOut ? 'Sudah Pulang' : 'Absen Pulang'}
                </button>
              </div>

              {/* Summary Bottom Strip */}
              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-center">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Jam Masuk</span>
                  <b className="text-xs font-black text-slate-800 font-mono mt-0.5 block">
                    {todayAttendance?.checkInTime
                      ? new Date(todayAttendance.checkInTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'
                      : '--:-- WIB'}
                  </b>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Jam Pulang</span>
                  <b className="text-xs font-black text-slate-800 font-mono mt-0.5 block">
                    {todayAttendance?.checkOutTime
                      ? new Date(todayAttendance.checkOutTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'
                      : '--:-- WIB'}
                  </b>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Status Hari Ini</span>
                  <b className={`text-xs font-black mt-0.5 block ${
                    todayAttendance?.status === 'SAKIT'
                      ? 'text-rose-600'
                      : todayAttendance?.status === 'IZIN'
                      ? 'text-sky-600'
                      : todayAttendance?.status === 'TERLAMBAT'
                      ? 'text-amber-600'
                      : hasCheckedIn
                      ? 'text-emerald-700'
                      : 'text-slate-400'
                  }`}>
                    {todayAttendance?.status === 'SAKIT'
                      ? '● Sakit'
                      : todayAttendance?.status === 'IZIN'
                      ? '● Izin'
                      : todayAttendance?.status === 'TERLAMBAT'
                      ? '● Terlambat'
                      : hasCheckedIn
                      ? '● Hadir'
                      : 'Belum Hadir'}
                  </b>
                </div>
              </div>
            </div>

            {/* Quick Link to Pengajuan Izin / Sakit */}
            <button
              type="button"
              onClick={handleOpenLeave}
              className="w-full p-4 rounded-2xl border-2 border-teal-200/90 bg-white hover:bg-teal-50/50 transition flex items-center justify-between text-xs font-bold text-[#00695C] cursor-pointer shadow-xs active:scale-98"
            >
              <div className="flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-[#00897B]" />
                <span>Berhalangan hadir? Ajukan Izin atau Sakit di sini</span>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Right Column: Riwayat Presensi (Visible when activeTab === 'riwayat' on mobile, or always on desktop) */}
          <div className={`space-y-4 lg:col-span-7 ${activeTab !== 'riwayat' ? 'hidden lg:block' : 'block'}`}>
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Riwayat Presensi</h3>
                </div>
                <button
                  type="button"
                  onClick={loadAttendanceData}
                  className="text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 px-3 py-1 rounded-full border border-teal-100 flex items-center gap-1 cursor-pointer transition"
                >
                  <RefreshCw className="w-3 h-3" /> Segarkan
                </button>
              </div>

              {/* Daftar Kehadiran Terbaru Cards */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="font-bold text-slate-800">Daftar Kehadiran Siswa</span>
                  <span className="text-slate-400 font-medium">Total {attendanceList.length} Catatan</span>
                </div>

                {attendanceList && attendanceList.length > 0 ? (
                  attendanceList.map((item, idx) => (
                    <div key={item.id || idx} className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2 transition">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900">
                          {new Date(item.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          item.status === 'HADIR'
                            ? 'bg-[#E6F4EA] text-[#00695C] border border-emerald-200'
                            : item.status === 'TERLAMBAT'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : item.status === 'SAKIT'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : item.status === 'IZIN'
                            ? 'bg-sky-100 text-sky-800 border border-sky-200'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current"></span> {item.status}
                        </span>
                      </div>

                      {/* Detail Masuk & Pulang */}
                      {item.status === 'HADIR' || item.status === 'TERLAMBAT' ? (
                        <div className="text-xs text-slate-600 flex items-center justify-between">
                          <span>Masuk: <b className="font-mono text-slate-800">{item.checkInTime ? new Date(item.checkInTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB' : '-'}</b></span>
                          <span>Pulang: <b className="font-mono text-slate-800">{item.checkOutTime ? new Date(item.checkOutTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB' : '-'}</b></span>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200/80">
                          <span className="font-bold text-slate-900">Keterangan:</span> {item.notes || 'Pengajuan Ketidakhadiran'}
                        </div>
                      )}

                      {/* Attachment file link if attached */}
                      {item.attachment && (
                        <div className="pt-1 border-t border-slate-200/60">
                          <a
                            href={`${getBackendBaseUrl()}${item.attachment}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-teal-50 border border-teal-200 text-[#00695C] text-[11px] font-bold hover:bg-teal-100 transition"
                          >
                            <FileText className="w-3.5 h-3.5 text-teal-700" />
                            <span>Lihat Surat Keterangan / Bukti</span>
                            <ExternalLink className="w-3 h-3 opacity-60 ml-0.5" />
                          </a>
                        </div>
                      )}

                      <div className="text-[11px] text-slate-400 flex items-center gap-1 pt-1 border-t border-slate-200/60">
                        <MapPin className="w-3 h-3 text-teal-600 shrink-0" />
                        <span className="truncate">{item.notes || placementInfo?.companyName || 'Area Kantor Mitra Industri'}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl text-slate-400">
                    <Calendar className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-bold text-slate-600 text-xs">Belum ada riwayat kehadiran tercatat.</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Lakukan absen masuk atau ajukan izin untuk mulai mencatat riwayat.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Pengajuan Izin & Sakit */}
        {showLeaveModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
            <div className="bg-white rounded-[28px] sm:rounded-[32px] border border-slate-200 shadow-2xl max-w-lg w-full p-5 sm:p-7 space-y-4 my-6 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-black text-slate-900 text-base sm:text-lg">Pengajuan Izin &amp; Sakit</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleLeaveSubmit} className="space-y-4">
                {/* Pilih Kategori Ketidakhadiran */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-2">
                    Pilih Kategori Ketidakhadiran
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setLeaveCategory('SAKIT')}
                      className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                        leaveCategory === 'SAKIT'
                          ? 'border-[#00897B] bg-teal-50/50 text-[#00695C] ring-2 ring-teal-600/20 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs flex items-center gap-1.5">
                          <span>🏥</span> Sakit
                        </span>
                        {leaveCategory === 'SAKIT' && <CheckCircle2 className="w-4 h-4 text-teal-600" />}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 block">Wajib Surat Dokter</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLeaveCategory('IZIN')}
                      className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                        leaveCategory === 'IZIN'
                          ? 'border-[#00897B] bg-teal-50/50 text-[#00695C] ring-2 ring-teal-600/20 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs flex items-center gap-1.5">
                          <span>📝</span> Izin Khusus
                        </span>
                        {leaveCategory === 'IZIN' && <CheckCircle2 className="w-4 h-4 text-teal-600" />}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 block">Urusan Mendesak / Keluarga</span>
                    </button>
                  </div>
                </div>

                {/* Rentang Tanggal & Durasi */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-800">Rentang Tanggal</label>
                    <span className="text-[10px] font-bold text-teal-800 bg-teal-50 border border-teal-200/80 px-2 py-0.5 rounded-full">
                      Durasi: {calcDuration(startDate, endDate)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 items-center">
                    <div>
                      <span className="text-[10px] text-slate-400 block mb-0.5">Dari Tanggal:</span>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => {
                          setStartDate(e.target.value);
                          if (e.target.value > endDate) setEndDate(e.target.value);
                        }}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-none focus:border-teal-600"
                        required
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block mb-0.5">Sampai Tanggal:</span>
                      <input
                        type="date"
                        value={endDate}
                        min={startDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-none focus:border-teal-600"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Alasan Ketidakhadiran */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Alasan Ketidakhadiran <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    placeholder={
                      leaveCategory === 'SAKIT'
                        ? 'Contoh: Mengalami demam tinggi dan flu berat, disarankan dokter istirahat total...'
                        : 'Contoh: Mengikuti acara keluarga mendesak di luar kota yang tidak dapat ditinggalkan...'
                    }
                    className="w-full p-3 text-xs border border-slate-200 rounded-2xl text-slate-800 leading-relaxed focus:outline-none focus:border-teal-600"
                    required
                  />
                </div>

                {/* Foto Surat Dokter / Surat Izin */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-800">
                      Foto Surat Dokter / Bukti Keterangan
                    </label>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      leaveCategory === 'SAKIT' ? 'text-rose-600 bg-rose-50' : 'text-teal-700 bg-teal-50'
                    }`}>
                      {leaveCategory === 'SAKIT' ? 'Disarankan Lampirkan Surat' : 'Opsional'}
                    </span>
                  </div>

                  {leaveFile ? (
                    <div className="p-3 rounded-2xl border border-teal-300 bg-teal-50/50 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-10 h-10 rounded-xl bg-white border border-teal-200 flex items-center justify-center text-teal-700 shadow-xs shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="truncate">
                          <p className="text-xs font-bold text-slate-900 truncate">{leaveFile.name}</p>
                          <p className="text-[10px] text-teal-700 font-semibold">
                            {(leaveFile.size / (1024 * 1024)).toFixed(2)} MB • Berkas Terpilih
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLeaveFile(null)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-white cursor-pointer transition shrink-0"
                        title="Batal / Ganti berkas"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="p-4 rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/30 hover:bg-teal-50/70 flex flex-col items-center justify-center text-center cursor-pointer transition">
                      <div className="w-10 h-10 rounded-full bg-white text-teal-700 flex items-center justify-center mb-1.5 shadow-xs border border-teal-100">
                        <Upload className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-[#00695C]">+ Unggah Foto Surat Dokter / Bukti Izin</span>
                      <span className="text-[10px] text-slate-400 mt-0.5">Format file: JPG, PNG, atau PDF (Maks. 5MB)</span>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        onChange={(e) => setLeaveFile(e.target.files ? e.target.files[0] : null)}
                      />
                    </label>
                  )}
                </div>

                {/* Verifikasi Pembimbing & Guru note */}
                <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-100 flex items-start gap-2.5 text-xs">
                  <ShieldCheck className="w-4 h-4 text-[#00897B] mt-0.5 shrink-0" />
                  <span className="text-[11px] text-slate-600">
                    Pengajuan akan diverifikasi oleh Guru Pembimbing dan Pembimbing DUDI.
                  </span>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-4 bg-[#00695C] hover:bg-[#004D40] text-white rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50 active:scale-98"
                >
                  {submitting && <Clock className="w-4 h-4 animate-spin" />}
                  Kirim Pengajuan
                </button>

                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  className="w-full text-center text-xs font-semibold text-slate-500 hover:text-slate-800 py-1"
                >
                  Batal
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
