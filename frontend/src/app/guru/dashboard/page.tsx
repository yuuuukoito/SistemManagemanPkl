'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import {
  Users,
  CheckCircle2,
  Clock,
  FileCheck2,
  Bell,
  ChevronRight,
  Download,
  FileText,
  Loader2,
} from 'lucide-react';

export default function GuruDashboardPage() {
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
        console.error('Failed to load teacher stats:', err);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const totalMentored = stats?.totalMentored ?? 0;
  const pendingReviewCount = stats?.pendingReviewCount ?? 0;
  const students = stats?.students || [];
  const pendingJournals = stats?.pendingJournals || [];
  const todayStats = stats?.todayStats || { totalHadir: 0, hadir: 0, terlambat: 0, totalIzinSakit: 0, izin: 0, sakit: 0, belumHadir: 0 };

  const formatTime = (timeStr?: string | null) => {
    if (!timeStr) return '';
    try {
      const date = new Date(timeStr);
      return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    } catch {
      return '';
    }
  };

  const getAttendanceBadge = (att: any) => {
    if (!att) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
          <Clock className="w-3 h-3 text-slate-400" /> Belum Absen
        </span>
      );
    }
    if (att.status === 'HADIR') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Hadir {att.checkInTime ? `(${formatTime(att.checkInTime)})` : ''}
        </span>
      );
    }
    if (att.status === 'TERLAMBAT') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
          <Clock className="w-3 h-3 text-amber-600" /> Terlambat {att.checkInTime ? `(${formatTime(att.checkInTime)})` : ''}
        </span>
      );
    }
    if (att.status === 'SAKIT') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0"></span>
          Sakit (Surat)
        </span>
      );
    }
    if (att.status === 'IZIN') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200 whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0"></span>
          Izin
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap">
        {att.status}
      </span>
    );
  };

  return (
    <DashboardLayout allowedRoles={['TEACHER', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Dashboard Guru
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/guru/monitoring"
              className="px-4 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 active:scale-95"
            >
              + Catat Monev
            </Link>
          </div>
        </div>

        {/* 4 Stats Cards Across Screen */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-center">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Siswa Bimbingan</span>
            <b className="text-2xl font-black text-slate-900 font-mono mt-1 block">
              {loading ? '-' : totalMentored}
            </b>
            <span className="text-[11px] text-slate-500 font-medium">Peserta PKL Aktif</span>
          </div>

          <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-4 shadow-xs">
            <span className="text-[10px] font-bold text-emerald-700 block uppercase tracking-wider">Presensi Hadir</span>
            <b className="text-2xl font-black text-emerald-800 font-mono mt-1 block">
              {loading ? '-' : todayStats.totalHadir}
            </b>
            <span className="text-[11px] text-emerald-600 font-medium font-semibold">
              {todayStats.totalHadir > 0 ? (todayStats.terlambat > 0 ? `${todayStats.terlambat} Terlambat` : 'Tepat Waktu') : 'Belum Ada Hadir'}
            </span>
          </div>

          <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 shadow-xs">
            <span className="text-[10px] font-bold text-amber-700 block uppercase tracking-wider">Izin / Sakit</span>
            <b className="text-2xl font-black text-amber-800 font-mono mt-1 block">
              {loading ? '-' : todayStats.totalIzinSakit}
            </b>
            <span className="text-[11px] text-amber-600 font-medium font-semibold">
              {todayStats.totalIzinSakit > 0 ? `${todayStats.sakit} Sakit, ${todayStats.izin} Izin` : '0 Keterangan'}
            </span>
          </div>

          <div className="bg-teal-50/60 border border-teal-200/80 rounded-2xl p-4 shadow-xs">
            <span className="text-[10px] font-bold text-[#00695C] block uppercase tracking-wider">Perlu Review</span>
            <b className="text-2xl font-black text-[#00695C] font-mono mt-1 block">
              {loading ? '-' : pendingReviewCount}
            </b>
            <span className="text-[11px] text-teal-700 font-medium font-semibold">Logbook Menunggu</span>
          </div>
        </div>

        {/* 2-Column Responsive Layout on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (lg:col-span-7): Teacher Hero + Student Attendance List */}
          <div className="lg:col-span-7 space-y-6">
            {/* Guru Hero Header */}
            <div className="bg-gradient-to-br from-[#064E3B] via-[#053D2F] to-[#004D40] text-white p-5 sm:p-6 rounded-3xl shadow-lg border border-teal-800/40 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center text-white font-black text-2xl shadow-sm shrink-0">
                  {(user?.name || 'G')[0]}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-black tracking-tight">{user?.name || 'Guru Pembimbing'}</h2>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400 text-teal-950 uppercase">
                      Pembimbing
                    </span>
                  </div>
                  <p className="text-xs text-teal-100 font-medium mt-0.5">
                    Guru Pembimbing PKL
                  </p>
                  <p className="text-[11px] text-teal-300 mt-1 font-semibold">
                    {totalMentored > 0 ? `${totalMentored} Siswa Bimbingan Aktif` : 'Belum Ada Siswa Bimbingan'}
                  </p>
                </div>
              </div>
              <Link
                href="/guru/review-jurnal"
                className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition cursor-pointer relative shrink-0"
                title="Review Logbook"
              >
                <Bell className="w-5 h-5" />
                {pendingReviewCount > 0 && (
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400 absolute top-2 right-2 animate-pulse"></span>
                )}
              </Link>
            </div>

            {/* Section 1: Kehadiran Siswa Bimbingan Hari Ini */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Kehadiran Siswa Hari Ini</h3>
                </div>
                <Link href="/guru/absensi" className="text-xs font-bold text-[#00695C] hover:underline flex items-center gap-1">
                  Lihat Semua &rarr;
                </Link>
              </div>

              {loading ? (
                <div className="py-8 text-center text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-teal-600 mb-2" />
                  Memuat data siswa...
                </div>
              ) : students.length === 0 ? (
                <div className="py-10 text-center text-slate-400 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
                  <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-700">Belum ada siswa bimbingan yang terdaftar.</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Siswa yang dibimbing akan muncul setelah diverifikasi oleh Admin PKL.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {students.map((p: any) => (
                    <div key={p.id} className="p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-100 flex items-center justify-between transition">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-teal-800 text-white font-bold text-xs flex items-center justify-center">
                          {(p.student?.user?.name || 'S')[0]}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{p.student?.user?.name}</p>
                          <p className="text-[11px] text-slate-500">{p.company?.name || 'DUDI Mitra'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getAttendanceBadge(p.todayAttendance)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column (lg:col-span-5): Pending Journals & Quick Shortcuts */}
          <div className="lg:col-span-5 space-y-6">
            {/* Section 2: Logbook Perlu Diverifikasi */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Review Logbook</h3>
                </div>
                <Link href="/guru/review-jurnal" className="text-xs font-bold text-[#00695C] hover:underline flex items-center gap-1">
                  Semua &rarr;
                </Link>
              </div>

              {loading ? (
                <div className="py-8 text-center text-slate-400">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto text-teal-600" />
                </div>
              ) : pendingJournals.length === 0 ? (
                <div className="py-8 text-center text-slate-400 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
                  <FileCheck2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-700">Semua logbook telah tervalidasi.</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Tidak ada jurnal menunggu verifikasi saat ini.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingJournals.map((j: any) => (
                    <div key={j.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-teal-800 text-white font-bold text-xs flex items-center justify-center">
                            {(j.student?.user?.name || 'S')[0]}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900">{j.student?.user?.name}</p>
                            <p className="text-[10px] text-slate-400">{new Date(j.date).toLocaleDateString('id-ID')}</p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
                          Menunggu
                        </span>
                      </div>
                      <p className="text-xs text-slate-800 font-medium leading-relaxed line-clamp-2">{j.activity}</p>
                      <div className="flex items-center justify-end pt-2 border-t border-slate-200/60">
                        <Link
                          href={`/guru/review-jurnal/${j.id}`}
                          className="py-2 px-3.5 bg-[#00897B] hover:bg-[#00796B] text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-xs cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Review Logbook
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Action Box */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Aksi Cepat</h3>
              <div className="space-y-2">
                <Link
                  href="/guru/penilaian"
                  className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-teal-50 border border-slate-200 text-slate-800 text-xs font-bold transition flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-teal-700" />
                    <span>Input Penilaian Sekolah</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>

                <Link
                  href="/guru/absensi"
                  className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-teal-50 border border-slate-200 text-slate-800 text-xs font-bold transition flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <Download className="w-4 h-4 text-teal-700" />
                    <span>Unduh Rekap Presensi</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
