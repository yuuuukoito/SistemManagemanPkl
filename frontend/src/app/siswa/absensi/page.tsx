'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  CalendarCheck,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  FileUp,
  Loader2,
  Calendar,
  X,
} from 'lucide-react';

export default function SiswaAbsensiPage() {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [attendanceList, setAttendanceList] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Leave modal state
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveStatus, setLeaveStatus] = useState<'IZIN' | 'SAKIT'>('IZIN');
  const [leaveDate, setLeaveDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [leaveNotes, setLeaveNotes] = useState('');
  const [leaveFile, setLeaveFile] = useState<File | null>(null);

  // Clock timer
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCurrentDate(now.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadAttendanceData = async () => {
    setLoading(true);
    const [resToday, resList] = await Promise.all([
      api.get('/attendance/today'),
      api.get('/attendance/list'),
    ]);

    if (resToday.success) setTodayAttendance(resToday.data);
    if (resList.success && resList.data) {
      setAttendanceList(resList.data);
      setSummary(resList.summary || {});
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAttendanceData();
  }, []);

  const handleCheckIn = async () => {
    setSubmitting(true);
    setMessage(null);

    // Get optional geolocation
    let lat: number | null = null;
    let long: number | null = null;
    if (navigator.geolocation) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 3000 });
        });
        lat = pos.coords.latitude;
        long = pos.coords.longitude;
      } catch {
        // Continue without coordinates
      }
    }

    const res = await api.post('/attendance/check-in', {
      latitude: lat,
      longitude: long,
      notes: 'Absensi Masuk Web PKL Siswa',
    });

    if (res.success) {
      setMessage({ type: 'success', text: res.message || 'Absen masuk berhasil!' });
      loadAttendanceData();
    } else {
      setMessage({ type: 'error', text: res.message || 'Gagal melakukan absen masuk.' });
    }
    setSubmitting(false);
  };

  const handleCheckOut = async () => {
    setSubmitting(true);
    setMessage(null);

    const res = await api.post('/attendance/check-out');
    if (res.success) {
      setMessage({ type: 'success', text: res.message || 'Absen pulang berhasil!' });
      loadAttendanceData();
    } else {
      setMessage({ type: 'error', text: res.message || 'Gagal melakukan absen pulang.' });
    }
    setSubmitting(false);
  };

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    const formData = new FormData();
    formData.append('date', leaveDate);
    formData.append('status', leaveStatus);
    formData.append('notes', leaveNotes);
    if (leaveFile) {
      formData.append('attachment', leaveFile);
    }

    const res = await api.post('/attendance/leave', formData);
    if (res.success) {
      setShowLeaveModal(false);
      setMessage({ type: 'success', text: res.message || 'Pengajuan izin berhasil dicatat.' });
      loadAttendanceData();
    } else {
      setMessage({ type: 'error', text: res.message || 'Gagal mengajukan izin.' });
    }
    setSubmitting(false);
  };

  return (
    <DashboardLayout allowedRoles={['STUDENT']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Presensi & Absensi Web PKL</h1>
          <p className="text-xs text-slate-500 mt-1">
            Lakukan absensi masuk, absen pulang harian, atau ajukan izin/sakit beserta bukti surat keterangan.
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

        {/* Live Clock & Action Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold mb-3">
              <Clock className="w-3.5 h-3.5" /> Waktu Server Realtime
            </div>
            <div suppressHydrationWarning className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 font-mono">
              {currentTime || '--:--:--'}
            </div>
            <p suppressHydrationWarning className="text-xs font-semibold text-slate-500 mt-1">
              {currentDate || 'Memuat tanggal...'}
            </p>
            <p className="text-[11px] text-slate-400 mt-2">
              Jam Masuk Standar: <b>08:00 WIB</b> (Toleransi keterlambatan s/d 08:15 WIB).
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Status Presensi Hari Ini
            </h3>

            {todayAttendance ? (
              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Status Kehadiran:</span>
                  <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                    todayAttendance.status === 'HADIR' ? 'bg-emerald-100 text-emerald-800' :
                    todayAttendance.status === 'TERLAMBAT' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                  }`}>
                    {todayAttendance.status}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Absen Masuk:</span>
                  <b className="font-mono">
                    {todayAttendance.checkInTime ? new Date(todayAttendance.checkInTime).toLocaleTimeString('id-ID') : '-'}
                  </b>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Absen Pulang:</span>
                  <b className="font-mono">
                    {todayAttendance.checkOutTime ? new Date(todayAttendance.checkOutTime).toLocaleTimeString('id-ID') : 'Belum Absen Pulang'}
                  </b>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 mb-4">
                Anda belum melakukan absensi masuk untuk hari ini.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCheckIn}
                disabled={submitting || (todayAttendance && !!todayAttendance.checkInTime)}
                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Absen Masuk
              </button>

              <button
                type="button"
                onClick={handleCheckOut}
                disabled={submitting || !todayAttendance || (todayAttendance && !!todayAttendance.checkOutTime)}
                className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Clock className="w-4 h-4" />}
                Absen Pulang
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowLeaveModal(true)}
              className="w-full mt-2 py-2 text-xs font-bold text-slate-600 hover:text-indigo-600 hover:bg-white rounded-xl transition border border-dashed border-slate-300"
            >
              + Ajukan Izin / Sakit
            </button>
          </div>
        </div>

        {/* Summary Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Total Hari</span>
            <p className="text-xl font-black text-slate-800 mt-1">{summary.total || 0}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center">
            <span className="text-[11px] font-bold text-emerald-600 uppercase">Hadir</span>
            <p className="text-xl font-black text-emerald-700 mt-1">{summary.hadir || 0}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center">
            <span className="text-[11px] font-bold text-amber-600 uppercase">Terlambat</span>
            <p className="text-xl font-black text-amber-700 mt-1">{summary.terlambat || 0}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center">
            <span className="text-[11px] font-bold text-blue-600 uppercase">Izin / Sakit</span>
            <p className="text-xl font-black text-blue-700 mt-1">{(summary.izin || 0) + (summary.sakit || 0)}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center">
            <span className="text-[11px] font-bold text-rose-600 uppercase">Alpa</span>
            <p className="text-xl font-black text-rose-700 mt-1">{summary.alpa || 0}</p>
          </div>
        </div>

        {/* Attendance Log Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">Riwayat Catatan Absensi Anda</h2>
            <span className="text-xs text-slate-400 font-medium">Berdasarkan tanggal presensi</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[11px] border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Tanggal</th>
                  <th className="px-6 py-3.5">Absen Masuk</th>
                  <th className="px-6 py-3.5">Absen Pulang</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Keterangan / Bukti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-500" />
                      Memuat data absensi...
                    </td>
                  </tr>
                ) : attendanceList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                      Belum ada rekaman absensi.
                    </td>
                  </tr>
                ) : (
                  attendanceList.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-6 py-4 font-bold text-slate-800">
                        {new Date(a.date).toLocaleDateString('id-ID', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 font-mono">
                        {a.checkInTime ? new Date(a.checkInTime).toLocaleTimeString('id-ID') : '-'}
                      </td>
                      <td className="px-6 py-4 font-mono">
                        {a.checkOutTime ? new Date(a.checkOutTime).toLocaleTimeString('id-ID') : '-'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          a.status === 'HADIR' ? 'bg-emerald-100 text-emerald-800' :
                          a.status === 'TERLAMBAT' ? 'bg-amber-100 text-amber-800' :
                          a.status === 'IZIN' ? 'bg-blue-100 text-blue-800' :
                          a.status === 'SAKIT' ? 'bg-purple-100 text-purple-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-slate-600">{a.notes || '-'}</span>
                        {a.attachment && (
                          <a
                            href={`http://localhost:5000${a.attachment}`}
                            target="_blank"
                            className="block text-[11px] text-indigo-600 hover:underline font-bold mt-0.5"
                          >
                            Lihat Lampiran Bukti
                          </a>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Pengajuan Izin / Sakit */}
        {showLeaveModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-800 text-base">Pengajuan Izin / Sakit</h3>
                <button onClick={() => setShowLeaveModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleLeaveSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status Pengajuan</label>
                  <select
                    value={leaveStatus}
                    onChange={(e: any) => setLeaveStatus(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500 font-bold"
                  >
                    <option value="IZIN">Izin (Keperluan Sekolah/Pribadi)</option>
                    <option value="SAKIT">Sakit (Dengan Surat Dokter)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Izin</label>
                  <input
                    type="date"
                    required
                    value={leaveDate}
                    onChange={(e) => setLeaveDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Alasan / Keterangan</label>
                  <textarea
                    required
                    rows={3}
                    value={leaveNotes}
                    onChange={(e) => setLeaveNotes(e.target.value)}
                    placeholder="Tuliskan keterangan detail alasan izin..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Upload Bukti Surat (Foto/PDF)</label>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => setLeaveFile(e.target.files ? e.target.files[0] : null)}
                    className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowLeaveModal(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition flex items-center gap-1.5"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Kirim Pengajuan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
