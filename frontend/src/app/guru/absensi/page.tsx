'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  CalendarCheck,
  Clock,
  Search,
  CheckCircle2,
  AlertCircle,
  FileText,
  Loader2,
  MapPin,
} from 'lucide-react';

export default function GuruAbsensiPage() {
  const [attendance, setAttendance] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const loadData = async () => {
    setLoading(true);
    let query = '';
    if (statusFilter) query = `?status=${statusFilter}`;
    const res = await api.get(`/attendance/list${query}`);
    if (res.success && res.data) {
      setAttendance(res.data);
      setSummary(res.summary);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const filteredData = attendance.filter((item) => {
    const sName = item.student?.user?.name || '';
    const cName = item.placement?.company?.name || '';
    const q = search.toLowerCase();
    return sName.toLowerCase().includes(q) || cName.toLowerCase().includes(q);
  });

  const formatTime = (timeStr?: string) => {
    if (!timeStr) return '-';
    const date = new Date(timeStr);
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
  };

  return (
    <DashboardLayout allowedRoles={['TEACHER', 'ADMIN_PKL', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Rekap Kehadiran Siswa PKL (Guru Pembimbing)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pantau jam absen masuk, jam absen pulang, dan status kedisiplinan siswa bimbingan Anda.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="text-[11px] font-bold text-slate-400 uppercase">Total Log</div>
            <div className="text-xl font-black text-slate-800 mt-1">{summary?.total || 0}</div>
          </div>
          <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200/80 shadow-sm">
            <div className="text-[11px] font-bold text-emerald-600 uppercase">Hadir Tepat Waktu</div>
            <div className="text-xl font-black text-emerald-700 mt-1">{summary?.hadir || 0}</div>
          </div>
          <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80 shadow-sm">
            <div className="text-[11px] font-bold text-amber-600 uppercase">Terlambat</div>
            <div className="text-xl font-black text-amber-700 mt-1">{summary?.terlambat || 0}</div>
          </div>
          <div className="bg-sky-50/60 p-4 rounded-2xl border border-sky-200/80 shadow-sm">
            <div className="text-[11px] font-bold text-sky-600 uppercase">Izin / Sakit</div>
            <div className="text-xl font-black text-sky-700 mt-1">{(summary?.izin || 0) + (summary?.sakit || 0)}</div>
          </div>
          <div className="bg-rose-50/60 p-4 rounded-2xl border border-rose-200/80 shadow-sm">
            <div className="text-[11px] font-bold text-rose-600 uppercase">Alpa</div>
            <div className="text-xl font-black text-rose-700 mt-1">{summary?.alpa || 0}</div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama siswa atau perusahaan..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <button
              onClick={() => setStatusFilter('')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                statusFilter === '' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua Status
            </button>
            <button
              onClick={() => setStatusFilter('HADIR')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                statusFilter === 'HADIR' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Hadir
            </button>
            <button
              onClick={() => setStatusFilter('TERLAMBAT')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                statusFilter === 'TERLAMBAT' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Terlambat
            </button>
            <button
              onClick={() => setStatusFilter('IZIN')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                statusFilter === 'IZIN' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Izin / Sakit
            </button>
          </div>
        </div>

        {/* Attendance Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Nama Siswa</th>
                  <th className="py-3.5 px-4">Tanggal</th>
                  <th className="py-3.5 px-4">Jam Absen Masuk</th>
                  <th className="py-3.5 px-4">Jam Absen Pulang</th>
                  <th className="py-3.5 px-4">Status Kehadiran</th>
                  <th className="py-3.5 px-4">Catatan / Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
                      Memuat data absensi siswa...
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      Belum ada catatan absensi siswa.
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item) => {
                    const isHadir = item.status === 'HADIR';
                    const isLate = item.status === 'TERLAMBAT';
                    const isIzin = item.status === 'IZIN' || item.status === 'SAKIT';
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-800">{item.student?.user?.name || 'Siswa'}</div>
                          <div className="text-[11px] text-slate-400">{item.placement?.company?.name || '-'}</div>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-700">
                          {new Date(item.date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5 font-bold text-slate-800">
                            <Clock className="w-3.5 h-3.5 text-indigo-500" />
                            {formatTime(item.checkInTime)}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5 font-bold text-slate-700">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {item.checkOutTime ? formatTime(item.checkOutTime) : <span className="text-amber-600 text-[11px]">Belum Pulang</span>}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-block ${
                            isHadir ? 'bg-emerald-100 text-emerald-800' :
                            isLate ? 'bg-amber-100 text-amber-800' :
                            isIzin ? 'bg-sky-100 text-sky-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {item.notes || '-'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
