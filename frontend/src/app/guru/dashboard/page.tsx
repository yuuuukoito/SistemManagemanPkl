import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { serverApi } from '@/lib/serverApi';
import { GuruPendingJournalsClient } from './GuruPendingJournalsClient';
import {
  Users,
  FileCheck2,
  ClipboardList,
} from 'lucide-react';

export default async function GuruDashboardPage() {
  // SSR Data Fetching directly on Node.js server Next.js
  const res = await serverApi.get('/dashboard/stats');
  const stats = res.success ? res.data : null;

  const students = stats?.students || [];
  const pendingJournals = stats?.pendingJournals || [];
  const recentMonitorings = stats?.recentMonitorings || [];

  return (
    <DashboardLayout allowedRoles={['TEACHER']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Dashboard Guru Pembimbing Sekolah
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pantau perkembangan siswa bimbingan PKL, verifikasi jurnal kegiatan harian, dan catat hasil monitoring lapangan.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-card p-5 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Siswa Bimbingan</span>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-800 mt-2">
              {stats?.totalMentored || 0}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Siswa aktif di DUDI</p>
          </div>

          <div className="glass-card p-5 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Menunggu Review</span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <FileCheck2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-amber-600 mt-2">
              {stats?.pendingReviewCount || 0}
            </div>
            <p className="text-[11px] text-amber-700 mt-1">Jurnal perlu diverifikasi</p>
          </div>

          <div className="glass-card p-5 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Catatan Monitoring</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ClipboardList className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-800 mt-2">
              {recentMonitorings.length}
            </div>
            <p className="text-[11px] text-emerald-600 mt-1">Kunjungan tercatat</p>
          </div>
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pending Journals for Review (Interactive Client Component) */}
          <GuruPendingJournalsClient pendingJournals={pendingJournals} />

          {/* List of Mentored Students */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-800">Daftar Siswa Bimbingan Anda</h2>
              <span className="text-xs text-slate-400">{students.length} Siswa</span>
            </div>

            <div className="space-y-3">
              {students.map((p: any) => (
                <div key={p.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-slate-800">{p.student.user.name}</div>
                    <div className="text-[11px] text-slate-500">{p.student.className} • {p.company.name}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      {p._count?.journals || 0} Jurnal
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
