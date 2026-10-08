'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import {
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  FileEdit,
  PlusCircle,
  CalendarCheck,
  FileText,
  ChevronRight,
  Lock,
  Building2,
  Bell,
  Loader2,
} from 'lucide-react';

export default function SiswaDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        if (res.success && res.data) {
          setStats(res.data);
        }
      } catch (err) {
        console.error('Failed to load student stats:', err);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const placement = stats?.placement;
  const todayAttendance = stats?.todayAttendance;
  const attendanceStats = stats?.attendanceStats || { hadir: 0, izinSakit: 0, terlambat: 0 };
  const lastJournal = stats?.lastJournal;

  const todayFormatted = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <DashboardLayout allowedRoles={['STUDENT', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        {/* Top Desktop Breadcrumb / Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Dashboard Siswa PKL
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Pantau jadwal presensi, status logbook harian, dan informasi penempatan industri Anda.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1.5 rounded-xl bg-teal-50 border border-teal-200/80 text-[#00695C] text-xs font-bold flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> {todayFormatted}
            </span>
          </div>
        </div>

        {/* 2-Column Responsive Layout for Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Main Column (2 spans on desktop) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Siswa Profile Hero Header */}
            <div className="bg-gradient-to-br from-[#064E3B] via-[#053D2F] to-[#004D40] text-white p-5 sm:p-7 rounded-3xl shadow-lg border border-teal-800/40 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center text-white font-black text-2xl shadow-sm shrink-0">
                    {(user?.name || 'S')[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg sm:text-xl font-black tracking-tight">{user?.name || 'Siswa PKL'}</h2>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400 text-teal-950 uppercase">
                        Siswa Aktif
                      </span>
                    </div>
                    <p className="text-xs text-teal-100 font-medium mt-0.5">
                      SMK Muhammadiyah Pakem • {stats?.student?.className || placement?.student?.className || 'Peserta PKL'}
                    </p>
                    <p className="text-xs text-teal-300 font-semibold flex items-center gap-1.5 mt-1">
                      <Building2 className="w-3.5 h-3.5" />
                      {placement?.company?.name || 'Belum Ada Penempatan Perusahaan'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href="/siswa/kartu-peserta"
                    className="px-3.5 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold text-white transition flex items-center gap-1.5 cursor-pointer backdrop-blur-xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Kartu PKL</span>
                  </Link>
                </div>
              </div>

              {/* Status Presensi Hari Ini Box inside Hero */}
              <div className="mt-5 pt-5 border-t border-teal-700/50">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-teal-200">Presensi Hari Ini:</span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-200 border border-amber-300/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                        {todayAttendance?.status === 'HADIR' ? 'Hadir Masuk' : 'Belum Absen Masuk'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-teal-200 mt-2">
                      <MapPin className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                      <span className="truncate">{placement?.company?.address || 'Area DUDI Terdaftar'}</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-900/60 text-teal-300 border border-teal-700/60 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        Radius: 50m
                      </span>
                    </div>
                  </div>

                  {/* Presensi Action Buttons */}
                  <div className="flex items-center gap-2.5">
                    <Link
                      href="/siswa/absensi"
                      className="flex-1 py-3 px-4 bg-[#00897B] hover:bg-[#00796B] text-white rounded-xl text-xs font-bold text-center transition shadow-md shadow-teal-950/30 active:scale-98 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <CalendarCheck className="w-4 h-4" />
                      <span>Presensi Masuk</span>
                    </Link>
                    <Link
                      href="/siswa/absensi"
                      className="flex-1 py-3 px-4 bg-teal-900/60 hover:bg-teal-900/80 border border-teal-700/60 text-teal-200 rounded-xl text-xs font-semibold text-center transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Presensi Pulang</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Aksi Cepat Grid (4 Cards) */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs sm:text-sm font-bold text-slate-800">Menu & Aksi Cepat</h3>
                <span className="text-xs text-slate-400">Pintasan Fitur Siswa</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* 1. Tulis Jurnal */}
                <Link
                  href="/siswa/jurnal"
                  className="bg-white border border-slate-200 hover:border-teal-400 rounded-2xl p-4 flex flex-col items-center text-center shadow-xs transition group hover:shadow-md cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-2xl bg-teal-50 text-[#00897B] flex items-center justify-center mb-2 group-hover:scale-110 transition">
                    <FileEdit className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">Tulis Jurnal</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Catat Logbook Hari Ini</span>
                </Link>

                {/* 2. Izin / Sakit */}
                <Link
                  href="/siswa/absensi"
                  className="bg-white border border-slate-200 hover:border-rose-400 rounded-2xl p-4 flex flex-col items-center text-center shadow-xs transition group hover:shadow-md cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-2 group-hover:scale-110 transition">
                    <PlusCircle className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">Izin / Sakit</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Upload Bukti Surat</span>
                </Link>

                {/* 3. Rekap Absen */}
                <Link
                  href="/siswa/absensi"
                  className="bg-white border border-slate-200 hover:border-sky-400 rounded-2xl p-4 flex flex-col items-center text-center shadow-xs transition group hover:shadow-md cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mb-2 group-hover:scale-110 transition">
                    <CalendarCheck className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">Rekap Absen</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Riwayat Presensi PKL</span>
                </Link>

                {/* 4. Cetak Kartu */}
                <Link
                  href="/siswa/kartu-peserta"
                  className="bg-white border border-slate-200 hover:border-amber-400 rounded-2xl p-4 flex flex-col items-center text-center shadow-xs transition group hover:shadow-md cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-2 group-hover:scale-110 transition">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">Kartu PKL</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Lihat & Cetak Kartu</span>
                </Link>
              </div>
            </div>

            {/* Jurnal Terakhir Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Jurnal & Logbook Terbaru</h3>
                  <p className="text-xs text-slate-500">Catatan aktivitas magang yang terakhir diunggah</p>
                </div>
                {lastJournal ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Status: {lastJournal.status}
                  </span>
                ) : (
                  <span className="text-xs font-bold text-slate-400">Belum ada jurnal</span>
                )}
              </div>

              {lastJournal ? (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-teal-100 text-[#00695C] flex items-center justify-center shrink-0 shadow-xs">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 leading-snug">
                        {lastJournal.activity}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Tanggal: {new Date(lastJournal.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/siswa/jurnal"
                    className="px-4 py-2.5 bg-white border border-slate-300 hover:border-teal-500 text-slate-700 hover:text-teal-800 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <span>Buka Jurnal</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="py-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-2xl">
                  <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="font-semibold text-slate-600">Belum ada catatan aktivitas jurnal hari ini.</p>
                  <p className="text-slate-400 mt-0.5">Tuliskan kegiatan pekerjaan dan kompetensi yang dipelajari.</p>
                  <Link
                    href="/siswa/jurnal"
                    className="mt-3 px-4 py-2 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 shadow-sm"
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> Tulis Jurnal Harian Sekarang
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar Column (Progres PKL & Detail Tempat Magang) */}
          <div className="space-y-6">
            {/* Progres Masa PKL Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Progres Masa PKL</span>
                <span className="text-[11px] font-bold text-[#00695C] bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-100">
                  {placement ? 'PKL Aktif' : 'Menunggu Penempatan'}
                </span>
              </div>

              <div className="flex items-baseline justify-between mt-3">
                <div className="text-3xl font-black text-[#00695C]">
                  {attendanceStats.hadir}{' '}
                  <span className="text-slate-400 text-sm font-semibold">Hari Hadir</span>
                </div>
                <span className="text-sm font-bold text-slate-600">
                  Total Tercatat
                </span>
              </div>

              {/* Progress bar visual */}
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mt-3">
                <div
                  className="bg-gradient-to-r from-teal-500 to-[#00695C] h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(10, attendanceStats.hadir * 2))}%` }}
                ></div>
              </div>

              {/* 3 mini stats grid */}
              <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-slate-100 text-center">
                <div className="bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-100">
                  <span className="text-[10px] text-emerald-700 uppercase font-bold block">Hadir</span>
                  <p className="text-base font-black text-emerald-800 mt-0.5">{attendanceStats.hadir}</p>
                  <span className="text-[9px] font-bold text-emerald-600">Hari</span>
                </div>
                <div className="bg-amber-50/60 p-2.5 rounded-xl border border-amber-100">
                  <span className="text-[10px] text-amber-700 uppercase font-bold block">Izin/Sakit</span>
                  <p className="text-base font-black text-amber-800 mt-0.5">{attendanceStats.izinSakit}</p>
                  <span className="text-[9px] font-bold text-amber-600">Hari</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Terlambat</span>
                  <p className="text-base font-black text-slate-800 mt-0.5">{attendanceStats.terlambat}</p>
                  <span className="text-[9px] font-bold text-slate-500">Hari</span>
                </div>
              </div>
            </div>

            {/* Informasi Tempat Magang & Pembimbing Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Informasi Penempatan Magang
              </h3>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 block">MITRA INDUSTRI (DUDI)</span>
                  <span className="text-xs font-bold text-slate-800 block mt-0.5">
                    {placement?.company?.name || 'Belum Ditempatkan'}
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    {placement?.company?.address || 'Alamat lokasi DUDI belum diatur'}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 block">GURU PEMBIMBING SEKOLAH</span>
                  <span className="text-xs font-bold text-slate-800 block mt-0.5">
                    {placement?.teacher?.user?.name || 'Belum Ditugaskan'}
                  </span>
                  <span className="text-[11px] text-teal-700 font-semibold block mt-0.5">
                    SMK Muhammadiyah Pakem
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 block">MENTOR / SUPERVISOR INDUSTRI</span>
                  <span className="text-xs font-bold text-slate-800 block mt-0.5">
                    {placement?.companySupervisor?.user?.name || placement?.company?.picName || 'Belum Ditugaskan'}
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    {placement?.division || 'Divisi Penempatan PKL'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
