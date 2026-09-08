import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { serverApi } from '@/lib/serverApi';
import { ScheduleFormClient } from './ScheduleFormClient';
import { PendingJournalsClient } from './PendingJournalsClient';
import { Users, FileCheck2 } from 'lucide-react';

export default async function IndustriDashboardPage() {
  // SSR Data Fetching on Node.js server Next.js
  const [resStats, resSet] = await Promise.all([
    serverApi.get('/dashboard/stats'),
    serverApi.get('/settings'),
  ]);

  const stats = resStats?.success ? resStats.data : null;
  const initialSchedule = resSet?.success && resSet?.data ? resSet.data : null;

  const interns = stats?.interns || [];
  const pendingJournals = stats?.pendingJournals || [];

  return (
    <DashboardLayout allowedRoles={['COMPANY_SUPERVISOR']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Dashboard Pembimbing Industri (DUDI)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pantau kehadiran dan aktivitas kerja siswa PKL di perusahaan Anda, berikan validasi tugas harian, dan isi evaluasi kinerja industri.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="glass-card p-5 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Siswa PKL di Perusahaan</span>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-800 mt-2">
              {stats?.totalInterns || 0}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Siswa aktif magang / PKL</p>
          </div>

          <div className="glass-card p-5 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Jurnal Menunggu Validasi</span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <FileCheck2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-amber-600 mt-2">
              {stats?.pendingReviewCount || 0}
            </div>
            <p className="text-[11px] text-amber-700 mt-1">Aktivitas baru diunggah</p>
          </div>
        </div>

        {/* Company Working Hours Schedule Setting (Client Component) */}
        <ScheduleFormClient initialSchedule={initialSchedule} />

        {/* Action Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Interns List */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-800">Siswa PKL di Divisi Anda</h2>
              <a href="/industri/penilaian" className="text-xs font-bold text-indigo-600 hover:text-indigo-700">
                Form Penilaian &rarr;
              </a>
            </div>

            <div className="space-y-3">
              {interns.map((p: any) => (
                <div key={p.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-slate-800">{p.student.user.name}</div>
                    <div className="text-[11px] text-slate-500">{p.student.className} • Divisi: {p.division || 'Umum'}</div>
                  </div>
                  <a
                    href="/industri/penilaian"
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition"
                  >
                    Beri Nilai DUDI
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Pending Journals (Interactive Client Component with Modal) */}
          <PendingJournalsClient journals={pendingJournals} />
        </div>
      </div>
    </DashboardLayout>
  );
}
