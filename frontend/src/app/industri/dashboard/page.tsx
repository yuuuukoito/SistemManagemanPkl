import React from 'react';
import Link from 'next/link';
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
            Dashboard Pembimbing Industri
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Kelola presensi, jurnal harian, dan penilaian siswa PKL di perusahaan Anda.
          </p>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Siswa Dimbimbing</p>
              <h3 className="text-2xl font-extrabold text-slate-800">{interns.length} Siswa</h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <FileCheck2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Jurnal Menunggu Review</p>
              <h3 className="text-2xl font-extrabold text-slate-800">{pendingJournals.length} Jurnal</h3>
            </div>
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
              <Link href="/industri/penilaian" className="text-xs font-bold text-indigo-600 hover:text-indigo-700">
                Form Penilaian &rarr;
              </Link>
            </div>

            <div className="space-y-3">
              {interns.map((p: any) => (
                <div key={p.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-slate-800">{p.student.user.name}</div>
                    <div className="text-[11px] text-slate-500">{p.student.className} • Divisi: {p.division || 'Umum'}</div>
                  </div>
                  <Link
                    href="/industri/penilaian"
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition"
                  >
                    Buka Form
                  </Link>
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
