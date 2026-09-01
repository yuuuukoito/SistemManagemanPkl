'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  Users,
  FileCheck2,
  ClipboardList,
  Award,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  Building2,
} from 'lucide-react';

export default function GuruDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => {
      if (res.success) {
        setStats(res.data);
      }
      setLoading(false);
    });
  }, []);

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
              {loading ? '...' : stats?.totalMentored || 0}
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
              {loading ? '...' : stats?.pendingReviewCount || 0}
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
              {loading ? '...' : recentMonitorings.length}
            </div>
            <p className="text-[11px] text-emerald-600 mt-1">Kunjungan tercatat</p>
          </div>
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pending Journals for Review */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-800">Jurnal Siswa Menunggu Verifikasi</h2>
              <a href="/guru/review-jurnal" className="text-xs font-bold text-indigo-600 hover:text-indigo-700">
                Review Semua &rarr;
              </a>
            </div>

            <div className="space-y-3">
              {pendingJournals.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">
                  Tidak ada jurnal yang menunggu review saat ini.
                </p>
              ) : (
                pendingJournals.map((j: any) => (
                  <div key={j.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-xs text-slate-800">{j.student.user.name}</div>
                      <div className="text-xs text-slate-600 font-medium mt-0.5">{j.activityTitle}</div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {new Date(j.date).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
                      </div>
                    </div>
                    <a
                      href="/guru/review-jurnal"
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition"
                    >
                      Review
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>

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
