'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  Users,
  GraduationCap,
  Building2,
  Layers,
  CheckCircle2,
  FileText,
  TrendingUp,
  Clock,
  Plus,
  RefreshCw,
  Loader2,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [companies, setCompanies] = useState<any[]>([]);
  const [attendanceSummary, setAttendanceSummary] = useState<any>({
    hadir: 0,
    terlambat: 0,
    izin: 0,
    sakit: 0,
    alpa: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboardData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const [resStats, resComp, resAtt] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/companies'),
        api.get('/attendance/list'),
      ]);

      if (resStats?.success && resStats.data) {
        setStats(resStats.data);
      } else {
        setStats({
          overview: {
            totalStudents: 0,
            totalTeachers: 0,
            totalCompanies: 0,
            activePlacements: 0,
          },
          recentPlacements: [],
          recentJournals: [],
        });
      }

      if (resComp?.success && Array.isArray(resComp.data)) {
        setCompanies(resComp.data);
      } else {
        setCompanies([]);
      }

      if (resAtt?.success && resAtt.summary) {
        setAttendanceSummary(resAtt.summary);
      } else {
        setAttendanceSummary({ hadir: 0, terlambat: 0, izin: 0, sakit: 0, alpa: 0 });
      }
    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const overview = stats?.overview || {
    totalStudents: 0,
    totalTeachers: 0,
    totalCompanies: companies.length,
    activePlacements: 0,
  };

  const totalAtt =
    (attendanceSummary.hadir || 0) +
    (attendanceSummary.terlambat || 0) +
    (attendanceSummary.izin || 0) +
    (attendanceSummary.sakit || 0) +
    (attendanceSummary.alpa || 0);

  const hadirPct = totalAtt > 0 ? Math.round(((attendanceSummary.hadir || 0) / totalAtt) * 100) : 0;
  const terlambatPct = totalAtt > 0 ? Math.round(((attendanceSummary.terlambat || 0) / totalAtt) * 100) : 0;
  const izinPct = totalAtt > 0 ? Math.round((((attendanceSummary.izin || 0) + (attendanceSummary.sakit || 0)) / totalAtt) * 100) : 0;
  const disiplinPct = totalAtt > 0 ? 100 - terlambatPct : 100;

  const recentPlacements = stats?.recentPlacements || [];
  const recentJournals = stats?.recentJournals || [];

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        {/* Top Header matching Page 29 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Dashboard Koordinator Admin PKL
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Pantau statistik master data, aktivitas absensi harian, dan monitoring penempatan PKL secara real-time.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => loadDashboardData(true)}
              disabled={refreshing}
              className="p-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
              title="Perbarui Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#00695C]' : 'text-slate-500'}`} />
            </button>
            <Link
              href="/admin/penempatan"
              className="px-4 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" /> Buat Penempatan
            </Link>
            <Link
              href="/admin/laporan"
              className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
            >
              <FileText className="w-3.5 h-3.5 text-slate-500" /> Rekap Laporan
            </Link>
          </div>
        </div>

        {/* 4 Stats Cards matching Real Database Counts */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Card 1: Total Siswa */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs hover:border-teal-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">TOTAL SISWA</span>
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              {loading ? <Loader2 className="w-6 h-6 animate-spin text-teal-600 inline" /> : (overview.totalStudents ?? 0)}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-600 mt-1.5 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Data aktif terdata
            </div>
          </div>

          {/* Card 2: Guru Pembimbing */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs hover:border-teal-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">GURU PEMBIMBING</span>
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              {loading ? <Loader2 className="w-6 h-6 animate-spin text-teal-600 inline" /> : (overview.totalTeachers ?? 0)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1.5 font-medium">
              Siap memonitor lapangan
            </div>
          </div>

          {/* Card 3: Mitra DUDI */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs hover:border-teal-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">MITRA DUDI</span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              {loading ? <Loader2 className="w-6 h-6 animate-spin text-teal-600 inline" /> : (overview.totalCompanies ?? companies.length ?? 0)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1.5 font-medium">
              Perusahaan mitra aktif
            </div>
          </div>

          {/* Card 4: PKL Berjalan */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs hover:border-teal-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">PKL BERJALAN</span>
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#00897B] flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              {loading ? <Loader2 className="w-6 h-6 animate-spin text-teal-600 inline" /> : (overview.activePlacements ?? 0)}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-teal-700 mt-1.5 font-bold">
              <TrendingUp className="w-3 h-3" /> Penempatan aktif
            </div>
          </div>
        </div>

        {/* Attendance Breakdown & DUDI Distribution Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Box 1: Analisis Tingkat Kehadiran PKL */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#00695C]" />
                  <h2 className="text-sm font-bold text-slate-900">Analisis Tingkat Kehadiran PKL</h2>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E6F4EA] text-[#00695C]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
                  {disiplinPct}% Disiplin
                </span>
              </div>

              {/* Progress bar with teal & amber */}
              <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden flex">
                <div style={{ width: `${hadirPct}%` }} className="bg-[#10B981] h-full" title={`Tepat Waktu: ${attendanceSummary.hadir || 0}`}></div>
                <div style={{ width: `${terlambatPct}%` }} className="bg-amber-400 h-full" title={`Terlambat: ${attendanceSummary.terlambat || 0}`}></div>
                <div style={{ width: `${izinPct}%` }} className="bg-teal-400 h-full" title={`Izin/Sakit: ${(attendanceSummary.izin || 0) + (attendanceSummary.sakit || 0)}`}></div>
              </div>

              {/* 3 Metric Badges */}
              <div className="grid grid-cols-3 gap-3 mt-4 text-center">
                <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-100">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase block tracking-wider">TEPAT WAKTU</span>
                  <b className="text-xl text-emerald-950 font-black">{attendanceSummary.hadir || 0}</b>
                </div>
                <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-100">
                  <span className="text-[10px] font-bold text-amber-800 uppercase block tracking-wider">TERLAMBAT</span>
                  <b className="text-xl text-amber-950 font-black">{attendanceSummary.terlambat || 0}</b>
                </div>
                <div className="p-3 bg-sky-50/70 rounded-xl border border-sky-100">
                  <span className="text-[10px] font-bold text-sky-800 uppercase block tracking-wider">IZIN / SAKIT</span>
                  <b className="text-xl text-sky-950 font-black">{(attendanceSummary.izin || 0) + (attendanceSummary.sakit || 0)}</b>
                </div>
              </div>
            </div>

            {/* Geofence notice matching Page 29 */}
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-start gap-2.5">
              <span className="w-2 h-2 rounded-full bg-teal-500 mt-1 shrink-0"></span>
              <div className="text-xs">
                <p className="font-bold text-slate-800">
                  Radius Geofence Presensi: 50 Meter (Aktif)
                </p>
                <p className="text-slate-500 mt-0.5 leading-relaxed">
                  {attendanceSummary.hadir || 0} siswa melakukan clock-in terverifikasi di dalam area radius kantor mitra DUDI.{' '}
                  <Link href="/admin/pengaturan" className="font-bold text-[#00695C] hover:underline">
                    Atur Geofence Presensi &rarr;
                  </Link>
                </p>
              </div>
            </div>
          </div>

          {/* Box 2: Sebaran Siswa di Mitra Industri */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#00695C]" />
                <h2 className="text-sm font-bold text-slate-900">Sebaran Siswa di Mitra Industri</h2>
              </div>
              <span className="text-[11px] font-bold text-slate-400">Kuota Terisi</span>
            </div>

            {companies.length === 0 ? (
              <div className="py-12 text-center text-slate-400 bg-slate-50/60 rounded-xl border border-dashed border-slate-200">
                <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-700">Belum ada data perusahaan mitra DUDI.</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Daftarkan mitra DUDI untuk melihat sebaran kuota.</p>
                <Link
                  href="/admin/perusahaan"
                  className="mt-3 inline-block px-3 py-1.5 bg-[#00695C] text-white text-xs font-bold rounded-lg shadow-xs hover:bg-[#004D40] transition"
                >
                  + Tambah Perusahaan Mitra
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {companies.slice(0, 7).map((c: any) => {
                  const filled = c.placements?.length || 0;
                  const quota = c.quota || 8;
                  const pct = Math.min(100, Math.round((filled / quota) * 100));
                  return (
                    <div key={c.id} className="space-y-1 text-xs">
                      <div className="flex justify-between font-bold text-slate-700">
                        <span className="truncate max-w-[260px]">{c.name}</span>
                        <span className="font-mono text-[11px] text-teal-800 font-extrabold">
                          {filled} / {quota} Siswa ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full rounded-full transition-all duration-500 ${
                            pct >= 100 ? 'bg-[#00897B]' : pct >= 75 ? 'bg-teal-500' : 'bg-teal-300'
                          }`}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Highlights: Penempatan Terbaru & Aktivitas Jurnal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Penempatan Siswa Terbaru */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900">Penempatan Siswa Terbaru</h2>
              <Link href="/admin/penempatan" className="text-xs font-bold text-[#00695C] hover:underline">
                Lihat Semua &rarr;
              </Link>
            </div>

            {recentPlacements.length === 0 ? (
              <div className="py-10 text-center text-slate-400 bg-slate-50/60 rounded-xl border border-dashed border-slate-200">
                <Users className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-700">Belum ada siswa yang ditempatkan.</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Hubungkan siswa dengan industri rekanan.</p>
                <Link
                  href="/admin/penempatan"
                  className="mt-3 inline-block px-3 py-1.5 bg-[#00695C] text-white text-xs font-bold rounded-lg shadow-xs hover:bg-[#004D40] transition"
                >
                  + Hubungkan Siswa PKL
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentPlacements.map((p: any) => (
                  <div key={p.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-teal-800 text-white font-bold text-xs flex items-center justify-center">
                        {(p.student?.user?.name || 'S')[0]}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">{p.student?.user?.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {p.student?.className} • {p.company?.name} ({p.division || 'Umum'})
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#E6F4EA] text-[#00695C]">
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Aktivitas Jurnal Siswa */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900">Aktivitas Jurnal Siswa</h2>
              <span className="text-[11px] font-bold text-slate-400">Terbaru</span>
            </div>

            {recentJournals.length === 0 ? (
              <div className="py-10 text-center text-slate-400 bg-slate-50/60 rounded-xl border border-dashed border-slate-200">
                <FileText className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-700">Belum ada catatan jurnal siswa.</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Jurnal harian siswa PKL akan tampil di sini saat dikirim.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentJournals.map((j: any) => (
                  <div key={j.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between hover:bg-teal-50/40 transition">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {j.student?.user?.name} • {j.placement?.company?.name}
                        </p>
                        <p className="text-[11px] text-slate-500 line-clamp-1">{j.activity}</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-700">
                      {j.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
