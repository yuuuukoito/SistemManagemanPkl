'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  Clock,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  CalendarCheck,
  Info,
} from 'lucide-react';

export default function AdminPengaturanPage() {
  const [checkInTime, setCheckInTime] = useState('08:00');
  const [lateTolerance, setLateTolerance] = useState('08:15');
  const [checkOutTime, setCheckOutTime] = useState('16:00');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadSettings = async () => {
    setLoading(true);
    const res = await api.get('/settings');
    if (res.success && res.data) {
      if (res.data.checkInTime) setCheckInTime(res.data.checkInTime);
      if (res.data.lateTolerance) setLateTolerance(res.data.lateTolerance);
      if (res.data.checkOutTime) setCheckOutTime(res.data.checkOutTime);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const res = await api.post('/settings', {
      checkInTime,
      lateTolerance,
      checkOutTime,
    });

    if (res.success) {
      setMessage({ type: 'success', text: 'Jadwal operasional presensi berhasil diperbarui!' });
    } else {
      setMessage({ type: 'error', text: res.message || 'Gagal menyimpan pengaturan.' });
    }
    setSaving(false);
  };

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Pengaturan Jadwal Presensi PKL
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Atur jam operasional absen masuk, batas toleransi keterlambatan, dan jam absen pulang untuk seluruh siswa.
          </p>
        </div>

        {message && (
          <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
            message.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}>
            {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
            {message.text}
          </div>
        )}

        {loading ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
            Memuat pengaturan jadwal presensi...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Form Inputs Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">Jam Operasional Presensi Harian</h3>
                  <p className="text-[11px] text-slate-400">Pilih jam dalam WIB (Format 24 Jam)</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Jam Masuk Standar
                  </label>
                  <input
                    type="time"
                    value={checkInTime}
                    onChange={(e) => setCheckInTime(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Waktu mulai absen masuk</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Batas Toleransi Terlambat
                  </label>
                  <input
                    type="time"
                    value={lateTolerance}
                    onChange={(e) => setLateTolerance(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-amber-50/50 border border-amber-300 rounded-xl text-xs font-bold text-amber-900 focus:outline-none focus:border-amber-500 focus:bg-white transition"
                  />
                  <p className="text-[10px] text-amber-700 mt-1">Siswa absen lewat jam ini dianggap TERLAMBAT</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Jam Pulang Standar
                  </label>
                  <input
                    type="time"
                    value={checkOutTime}
                    onChange={(e) => setCheckOutTime(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Waktu mulai bisa absen pulang</p>
                </div>
              </div>

              {/* Preview Card */}
              <div className="p-4 bg-indigo-50/60 rounded-xl border border-indigo-100 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-900">
                  <Info className="w-4 h-4 text-indigo-600" />
                  <span>Preview Tampilan Pada Akun Siswa:</span>
                </div>
                <p className="text-xs text-indigo-800 font-medium pl-6">
                  "Jam Masuk Standar: <b>{checkInTime} WIB</b> (Batas Keterlambatan: <b>{lateTolerance} WIB</b> • Jam Pulang: <b>{checkOutTime} WIB</b>)"
                </p>
              </div>

              {/* Submit Action */}
              <div className="flex items-center justify-end pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-md shadow-indigo-600/20 cursor-pointer disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Simpan Perubahan Jadwal
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
