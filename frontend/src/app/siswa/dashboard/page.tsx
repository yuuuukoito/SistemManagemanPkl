'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  CalendarCheck,
  BookOpen,
  Building2,
  GraduationCap,
  Award,
  CheckCircle2,
  Clock,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';

export default function SiswaDashboardPage() {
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

  const placement = stats?.placement;
  const todayAttendance = stats?.todayAttendance;
  const attendanceStats = stats?.attendanceStats || {};

  return (
    <DashboardLayout allowedRoles={['STUDENT']}>
      <div className="space-y-6">
        {/* Banner Penempatan */}
        {placement ? (
          <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="relative z-10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 text-xs font-semibold mb-3">
                <Building2 className="w-3.5 h-3.5" /> Tempat PKL Aktif
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {placement.company.name}
              </h1>
              <p className="text-indigo-200 text-xs mt-1 font-medium">
                Divisi: <b className="text-white">{placement.division || 'Software Development'}</b> • {placement.period.name}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-indigo-700/50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-700/60 flex items-center justify-center text-indigo-300">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-indigo-300 uppercase font-bold tracking-wider">Guru Pembimbing</span>
                    <p className="text-xs font-bold text-white">{placement.teacher?.user?.name || '-'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-700/60 flex items-center justify-center text-indigo-300">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-indigo-300 uppercase font-bold tracking-wider">Mentor Industri (DUDI)</span>
                    <p className="text-xs font-bold text-white">{placement.companySupervisor?.user?.name || '-'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-800 flex items-center gap-3">
            <AlertCircle className="w-6 h-6 shrink-0 text-amber-600" />
            <div>
              <h3 className="font-bold text-sm">Belum Ada Penempatan Aktif</h3>
              <p className="text-xs text-amber-700 mt-0.5">
                Hubungi Koordinator Admin PKL untuk menentukan perusahaan tempat Anda melaksanakan PKL.
              </p>
            </div>
          </div>
        )}

        {/* Quick Action Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <a
            href="/siswa/absensi"
            className="glass-card p-5 rounded-2xl flex flex-col justify-between hover:border-indigo-300 transition group"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Status Absensi Hari Ini</span>
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition">
                  <CalendarCheck className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                {todayAttendance ? (
                  <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                    todayAttendance.status === 'HADIR' ? 'bg-emerald-100 text-emerald-800' :
                    todayAttendance.status === 'TERLAMBAT' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {todayAttendance.status} ({todayAttendance.checkInTime ? new Date(todayAttendance.checkInTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-'})
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-rose-800">
                    Belum Absen Masuk
                  </span>
                )}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-600">
              <span>Buka Absensi Web</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
            </div>
          </a>

          <a
            href="/siswa/jurnal"
            className="glass-card p-5 rounded-2xl flex flex-col justify-between hover:border-indigo-300 transition group"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Jurnal Harian PKL</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition">
                  <BookOpen className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <p className="text-lg font-black text-slate-800">
                  {stats?.recentJournals?.length || 0} Jurnal Terkini
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">Dokumentasikan aktivitas harian Anda</p>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-600">
              <span>Isi Jurnal Hari Ini</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
            </div>
          </a>

          <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Kehadiran Akumulatif</span>
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <p className="text-lg font-black text-slate-800">
                  {attendanceStats.hadir || 0} Hari Masuk
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{attendanceStats.izinSakit || 0} Hari Izin / Sakit</p>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Status: Disiplin</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
          </div>
        </div>

        {/* Recent Journals List */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-800">Riwayat Jurnal Harian Anda</h2>
            <a href="/siswa/jurnal" className="text-xs font-bold text-indigo-600 hover:text-indigo-700">
              Lihat Semua &rarr;
            </a>
          </div>

          <div className="space-y-3">
            {stats?.recentJournals && stats.recentJournals.length > 0 ? (
              stats.recentJournals.map((j: any) => (
                <div key={j.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800">{j.activityTitle}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        j.status === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                        j.status === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {j.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{j.activityDesc}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {new Date(j.date).toLocaleDateString('id-ID', { dateStyle: 'full' })}
                    </p>
                  </div>

                  {j.comments && j.comments.length > 0 && (
                    <div className="text-right shrink-0">
                      <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
                        {j.comments.length} Catatan Pembimbing
                      </span>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">Belum ada jurnal yang diunggah.</p>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
