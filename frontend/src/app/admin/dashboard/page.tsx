'use client';

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  Users,
  GraduationCap,
  Building2,
  Layers,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  TrendingUp,
  ArrowUpRight,
  PieChart,
  BarChart3,
  CalendarCheck,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [companies, setCompanies] = useState<any[]>([]);
  const [attendanceSummary, setAttendanceSummary] = useState<any>({ hadir: 18, terlambat: 3, izin: 2, sakit: 1, alpa: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/companies'),
      api.get('/attendance/list'),
    ]).then(([resStats, resComp, resAtt]) => {
      if (resStats.success) setStats(resStats.data);
      if (resComp.success && resComp.data) setCompanies(resComp.data);
      if (resAtt.success && resAtt.summary) setAttendanceSummary(resAtt.summary);
      setLoading(false);
    });
  }, []);

  const overview = stats?.overview || {};
  const totalAtt = (attendanceSummary.hadir || 0) + (attendanceSummary.terlambat || 0) + (attendanceSummary.izin || 0) + (attendanceSummary.sakit || 0) + (attendanceSummary.alpa || 0) || 1;
  const hadirPct = Math.round(((attendanceSummary.hadir || 0) / totalAtt) * 100);
  const terlambatPct = Math.round(((attendanceSummary.terlambat || 0) / totalAtt) * 100);
  const izinPct = Math.round((((attendanceSummary.izin || 0) + (attendanceSummary.sakit || 0)) / totalAtt) * 100);

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
              Dashboard Koordinator Admin PKL
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Pantau statistik master data, aktivitas absensi harian, dan monitoring penempatan PKL secara real-time.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/admin/penempatan"
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              + Buat Penempatan
            </a>
            <a
              href="/admin/laporan"
              className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <FileText className="w-3.5 h-3.5" /> Rekap Laporan
            </a>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card p-4 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Siswa</span>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-800 mt-2">
              {loading ? '...' : overview.totalStudents || 0}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-600 mt-1 font-semibold">
              <CheckCircle2 className="w-3 h-3" /> Data aktif terdata
            </div>
          </div>

          <div className="glass-card p-4 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Guru Pembimbing</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-800 mt-2">
              {loading ? '...' : overview.totalTeachers || 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-medium">
              Siap memonitor lapangan
            </div>
          </div>

          <div className="glass-card p-4 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mitra DUDI</span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-800 mt-2">
              {loading ? '...' : overview.totalCompanies || 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-medium">
              Perusahaan mitra aktif
            </div>
          </div>

          <div className="glass-card p-4 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">PKL Berjalan</span>
              <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-800 mt-2">
              {loading ? '...' : overview.activePlacements || 0}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-indigo-600 mt-1 font-semibold">
              <TrendingUp className="w-3 h-3" /> Penempatan aktif
            </div>
          </div>
        </div>

        {/* Visual Analytics Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Visual Attendance Breakdown */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                <h2 className="text-sm font-bold text-slate-800">Analisis Tingkat Kehadiran PKL</h2>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                {hadirPct}% Disiplin
              </span>
            </div>

            {/* Visual Progress Bar */}
            <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
              <div style={{ width: `${hadirPct}%` }} className="bg-emerald-500 h-full" title={`Hadir: ${attendanceSummary.hadir || 0}`}></div>
              <div style={{ width: `${terlambatPct}%` }} className="bg-amber-400 h-full" title={`Terlambat: ${attendanceSummary.terlambat || 0}`}></div>
              <div style={{ width: `${izinPct}%` }} className="bg-blue-400 h-full" title={`Izin/Sakit`}></div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 text-center text-xs">
              <div className="p-2.5 bg-emerald-50/60 rounded-xl border border-emerald-100">
                <span className="text-[10px] font-bold text-emerald-800 uppercase block">Tepat Waktu</span>
                <b className="text-base text-emerald-900 font-mono">{attendanceSummary.hadir || 0}</b>
              </div>
              <div className="p-2.5 bg-amber-50/60 rounded-xl border border-amber-100">
                <span className="text-[10px] font-bold text-amber-800 uppercase block">Terlambat</span>
                <b className="text-base text-amber-900 font-mono">{attendanceSummary.terlambat || 0}</b>
              </div>
              <div className="p-2.5 bg-blue-50/60 rounded-xl border border-blue-100">
                <span className="text-[10px] font-bold text-blue-800 uppercase block">Izin / Sakit</span>
                <b className="text-base text-blue-900 font-mono">{(attendanceSummary.izin || 0) + (attendanceSummary.sakit || 0)}</b>
              </div>
            </div>
          </div>

          {/* Chart 2: Sebaran Penempatan Siswa per DUDI */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-amber-600" />
                <h2 className="text-sm font-bold text-slate-800">Sebaran Siswa di Mitra Industri</h2>
              </div>
              <span className="text-xs text-slate-400 font-medium">Kuota Terisi</span>
            </div>

            <div className="space-y-3">
              {companies.map((c) => {
                const filled = c.placements?.length || 0;
                const quota = c.quota || 5;
                const pct = Math.min(100, Math.round((filled / quota) * 100));
                return (
                  <div key={c.id} className="space-y-1 text-xs">
                    <div className="flex justify-between font-semibold text-slate-700">
                      <span className="truncate max-w-[220px]">{c.name}</span>
                      <span className="font-mono text-[11px] text-slate-500">{filled} / {quota} Siswa ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className={`h-full rounded-full ${
                          pct >= 80 ? 'bg-indigo-600' : pct >= 40 ? 'bg-indigo-400' : 'bg-slate-300'
                        }`}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Highlight Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Placements */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-800">Penempatan Siswa Terbaru</h2>
              <a href="/admin/penempatan" className="text-xs font-bold text-indigo-600 hover:text-indigo-700">
                Lihat Semua &rarr;
              </a>
            </div>
            <div className="space-y-3">
              {stats?.recentPlacements?.map((p: any) => (
                <div key={p.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-800">{p.student.user.name}</p>
                    <p className="text-[11px] text-slate-500">{p.student.className} • {p.company.name}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    {p.division || 'Umum'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Journals */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-800">Aktivitas Jurnal Siswa</h2>
              <span className="text-xs font-medium text-slate-500">5 Terakhir</span>
            </div>
            <div className="space-y-3">
              {stats?.recentJournals?.map((j: any) => (
                <div key={j.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{j.student.user.name}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      j.status === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                      j.status === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {j.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-1">{j.activityTitle}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{new Date(j.date).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
