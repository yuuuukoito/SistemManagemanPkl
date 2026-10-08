'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import {
  User,
  Building2,
  GraduationCap,
  Calendar,
  Bell,
  LogOut,
  Printer,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  CreditCard,
  Loader2,
} from 'lucide-react';

export default function SiswaProfilPage() {
  const { user, logout } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [showIdCard, setShowIdCard] = useState(false);

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then((res) => {
        if (res?.success) {
          setData(res.data);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const placement = data?.placement;
  const student = data?.student || placement?.student;
  const attendanceStats = data?.attendanceStats || { hadir: 0, totalDays: 0 };
  const totalJournalsCount = data?.totalJournalsCount ?? (data?.recentJournals?.length || 0);

  const hadirPct =
    attendanceStats.totalDays > 0
      ? Math.round((attendanceStats.hadir / attendanceStats.totalDays) * 100)
      : 100;

  const remainingDays = placement?.period?.endDate
    ? Math.max(0, Math.ceil((new Date(placement.period.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))
    : null;

  return (
    <DashboardLayout allowedRoles={['STUDENT', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Profil & Kartu Peserta PKL
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Informasi identitas akun siswa, penempatan mitra industri DUDI, dan kartu tanda peserta resmi.
            </p>
          </div>
          {/* Mobile Only View Switcher */}
          <div className="flex lg:hidden items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 w-fit">
            <button
              onClick={() => setShowIdCard(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                !showIdCard ? 'bg-[#00897B] text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <User className="w-3.5 h-3.5 inline mr-1" /> Profil
            </button>
            <button
              onClick={() => setShowIdCard(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                showIdCard ? 'bg-[#00897B] text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5 inline mr-1" /> Kartu PKL
            </button>
          </div>
        </div>

        {/* Responsive Grid: Side-by-Side on Desktop (lg+), Stacked/Toggled on Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (Desktop): Official ID Card Component */}
          <div className={`lg:col-span-5 space-y-4 ${showIdCard ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xs flex flex-col items-center text-center space-y-5">
              <div className="w-full max-w-sm bg-gradient-to-b from-[#064E3B] via-[#053D2F] to-[#042F2C] text-white p-6 rounded-3xl shadow-xl border border-teal-700/50 relative overflow-hidden">
                <div className="flex items-center justify-between border-b border-teal-700/60 pb-3">
                  <div className="text-left">
                    <p className="text-[10px] font-bold text-teal-300 uppercase tracking-widest">
                      SMK MUHAMMADIYAH PAKEM
                    </p>
                    <h3 className="text-xs font-black uppercase text-white mt-0.5">
                      KARTU PESERTA PKL {placement?.period?.academicYear || '2025/2026'}
                    </h3>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center font-black text-sm text-white">
                    PKL
                  </div>
                </div>

                <div className="my-5 flex flex-col items-center">
                  <div className="w-20 h-20 rounded-full bg-teal-800/80 border-2 border-teal-300 flex items-center justify-center text-2xl font-black text-white shadow-md">
                    {user?.name ? user.name.charAt(0) : 'S'}
                  </div>
                  <h4 className="text-base font-black text-white mt-2.5 tracking-tight">
                    {user?.name || 'Siswa PKL'}
                  </h4>
                  <p className="text-xs text-teal-200 font-mono font-bold mt-0.5">
                    NIS: {student?.nis || '-'} • NISN: {student?.nisn || '-'}
                  </p>
                  <p className="text-[11px] text-teal-300 font-semibold mt-0.5">
                    {student?.className || 'Kelas Belum Diatur'}
                  </p>
                </div>

                <div className="bg-black/30 rounded-2xl p-3.5 text-left text-xs space-y-2 border border-teal-800/60">
                  <div className="flex justify-between items-center">
                    <span className="text-teal-300/80 text-[11px]">Mitra Industri:</span>
                    <b className="text-white truncate max-w-[180px]">
                      {placement?.company?.name || 'Belum Ada Penempatan'}
                    </b>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-teal-300/80 text-[11px]">Status:</span>
                    <span className="text-emerald-300 font-bold text-[11px]">
                      ● {placement ? 'Terverifikasi Aktif' : 'Menunggu Penempatan'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-teal-700/60 flex items-center justify-between text-[11px] text-teal-300/80">
                  <span>PantauPKL SMK</span>
                  <QrCode className="w-5 h-5 text-white" />
                </div>
              </div>

              <div className="w-full max-w-sm flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-3 px-4 bg-[#00695C] hover:bg-[#004D40] text-white rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-teal-900/20 active:scale-95"
                >
                  <Printer className="w-4 h-4" /> Cetak Kartu ID
                </button>
              </div>
            </div>
          </div>

          {/* Right Column (Desktop): Profile Overview & Details */}
          <div className={`lg:col-span-7 space-y-5 ${!showIdCard ? 'block' : 'hidden lg:block'}`}>
            {/* Identity Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row items-center gap-5">
              <div className="w-20 h-20 rounded-2xl bg-teal-50 border-2 border-teal-200 flex items-center justify-center text-3xl font-black text-[#00695C] shadow-inner shrink-0">
                {(user?.name || 'S')[0]}
              </div>

              <div className="text-center sm:text-left flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h2 className="text-lg font-black text-slate-900 tracking-tight">
                    {user?.name || 'Siswa PKL'}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E6F4EA] text-[#00695C] border border-emerald-200 w-fit mx-auto sm:mx-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
                    {placement ? 'Aktif Magang' : 'Peserta PKL'}
                  </span>
                </div>
                <p className="text-xs font-mono font-bold text-slate-500 mt-1">
                  NIS: {student?.nis || '-'} • NISN: {student?.nisn || '-'} • {student?.className || '-'}
                </p>
                <p className="text-xs text-slate-600 font-medium mt-0.5">
                  SMK Muhammadiyah Pakem • Jurusan {student?.major || 'Rekayasa Perangkat Lunak'}
                </p>
              </div>
            </div>

            {/* Penempatan Magang & Pembimbing Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Penempatan Magang & Pembimbing
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Perusahaan DUDI</span>
                    <p className="text-xs font-bold text-slate-900 mt-0.5">
                      {placement?.company?.name || 'Belum Ada Penempatan'}
                    </p>
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      {placement?.division || 'Divisi Belum Diatur'}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Pembimbing PKL</span>
                    <p className="text-xs font-bold text-slate-900 mt-0.5">
                      {placement?.teacher?.user?.name || 'Belum Ditugaskan'} (Sekolah)
                    </p>
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      Mentor DUDI: {placement?.companySupervisor?.user?.name || placement?.company?.picName || 'Belum Ditugaskan'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Periode & Evaluasi Magang */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Periode & Evaluasi Magang
                </h3>
                <span className="text-xs text-slate-500 font-medium">
                  {placement?.period
                    ? `${new Date(placement.period.startDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} s/d ${new Date(placement.period.endDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`
                    : 'Periode Belum Ditentukan'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-center">
                <div className="bg-emerald-50/60 p-3 rounded-2xl border border-emerald-100">
                  <span className="text-[10px] text-emerald-700 font-bold uppercase block">Kehadiran</span>
                  <b className="text-lg font-black text-emerald-800 mt-0.5 block font-mono">
                    {hadirPct}%
                  </b>
                </div>
                <div className="bg-teal-50/60 p-3 rounded-2xl border border-teal-100">
                  <span className="text-[10px] text-[#00695C] font-bold uppercase block">Logbook Valid</span>
                  <b className="text-lg font-black text-[#00695C] mt-0.5 block font-mono">
                    {totalJournalsCount} Entri
                  </b>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Sisa Waktu</span>
                  <b className="text-lg font-black text-slate-800 mt-0.5 block font-mono">
                    {remainingDays !== null ? `${remainingDays} Hari` : '-'}
                  </b>
                </div>
              </div>
            </div>

            {/* Pengingat Presensi & Logbook Toggle */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-[#00695C] flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">Pengingat Presensi & Logbook</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Notifikasi otomatis saat jam masuk dan pulang kerja</p>
                </div>
              </div>

              {/* Interactive Switch Toggle */}
              <button
                type="button"
                onClick={() => setReminderEnabled(!reminderEnabled)}
                className={`w-12 h-6 rounded-full transition-colors p-1 cursor-pointer flex items-center ${
                  reminderEnabled ? 'bg-[#00897B] justify-end' : 'bg-slate-300 justify-start'
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-white shadow-xs"></div>
              </button>
            </div>

            {/* Keluar dari Akun Button */}
            <button
              type="button"
              onClick={logout}
              className="w-full py-3.5 px-4 bg-white hover:bg-rose-50 border border-rose-200 text-rose-600 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-98"
            >
              <LogOut className="w-4 h-4" />
              Keluar dari Akun Siswa
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
