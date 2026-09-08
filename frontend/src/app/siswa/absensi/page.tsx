'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api, getBackendBaseUrl } from '@/lib/api';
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
  Eye,
  ExternalLink,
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

  // Detail modal state
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<any>(null);

  const [settings, setSettings] = useState<any>({ checkInTime: '08:00', lateTolerance: '08:15', checkOutTime: '16:00' });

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
    const [resToday, resList, resSettings] = await Promise.all([
      api.get('/attendance/today'),
      api.get('/attendance/list'),
      api.get('/settings'),
    ]);

    if (resToday.success) setTodayAttendance(resToday.data);
    if (resList.success && resList.data) {
      setAttendanceList(resList.data);
      setSummary(resList.summary || {});
    }
    if (resSettings?.success && resSettings?.data) {
      setSettings(resSettings.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAttendanceData();
  }, []);

  const handleCheckIn = async () => {
    setSubmitting(true);
    setMessage(null);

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

    const todayYMD = new Date().toISOString().split('T')[0];
    if (leaveDate === todayYMD && todayAttendance && (todayAttendance.checkInTime || ['HADIR', 'TERLAMBAT'].includes(todayAttendance.status))) {
      setMessage({ type: 'error', text: 'Anda telah melakukan absen masuk hari ini, tidak dapat mengajukan izin/sakit.' });
      setSubmitting(false);
      setShowLeaveModal(false);
      return;
    }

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

  const openDetailModal = (item: any) => {
    setSelectedDetail(item);
    setShowDetailModal(true);
  };

  return (
    <DashboardLayout allowedRoles={['STUDENT']}>
      <div className="space-y-6 max-w-6xl">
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

        {/* Realtime Clock & Action Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Clock Widget */}
          <div className="lg:col-span-2 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 p-6 rounded-2xl border border-indigo-100 flex flex-col justify-between shadow-sm">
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
              <p className="text-[11px] text-slate-500 mt-2">
                Jam Masuk Standar: <b>{settings.checkInTime || '08:00'} WIB</b> (Batas Keterlambatan: <b>{settings.lateTolerance || '08:15'} WIB</b> • Jam Pulang: <b>{settings.checkOutTime || '16:00'} WIB</b>).
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Status Presensi Hari Ini
              </h3>
              {todayAttendance && (
                <button
                  onClick={() => openDetailModal(todayAttendance)}
                  className="text-[11px] font-bold text-indigo-600 hover:underline flex items-center gap-1"
                >
                  <Eye className="w-3 h-3" /> Detail
                </button>
              )}
            </div>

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

            {/* Action Buttons */}
            {(() => {
              const currentHour = new Date().getHours();
              const isBefore11 = currentHour < 11;
              const hasCheckedIn = todayAttendance && (!!todayAttendance.checkInTime || ['HADIR', 'TERLAMBAT'].includes(todayAttendance?.status));
              const hasLeaveToday = todayAttendance && ['IZIN', 'SAKIT'].includes(todayAttendance?.status);
              const hasCheckedOut = todayAttendance && !!todayAttendance.checkOutTime;

              return (
                <div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleCheckIn}
                      disabled={submitting || hasCheckedIn || hasLeaveToday}
                      className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                      title={hasLeaveToday ? 'Tidak dapat absen karena dalam status izin/sakit' : hasCheckedIn ? 'Sudah absen masuk hari ini' : 'Absen Masuk'}
                    >
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      Absen Masuk
                    </button>

                    <button
                      type="button"
                      onClick={handleCheckOut}
                      disabled={submitting || !hasCheckedIn || hasCheckedOut || isBefore11 || hasLeaveToday}
                      className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                      title={isBefore11 ? 'Absen pulang hanya dapat dilakukan mulai pukul 11:00 WIB' : !hasCheckedIn ? 'Harus absen masuk terlebih dahulu' : 'Absen Pulang'}
                    >
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Clock className="w-4 h-4" />}
                      Absen Pulang
                    </button>
                  </div>

                  {/* Informational notices */}
                  {isBefore11 && hasCheckedIn && !hasCheckedOut && (
                    <p className="text-[11px] text-amber-600 font-semibold mt-2 text-center bg-amber-50 py-1 px-2 rounded-lg border border-amber-200/60">
                      ⏰ Absen pulang baru dibuka mulai pukul 11:00 WIB.
                    </p>
                  )}

                  {!hasCheckedIn && !hasLeaveToday && (
                    <p className="text-[11px] text-slate-500 font-medium mt-2 text-center">
                      💡 Silakan lakukan absen masuk terlebih dahulu sebelum absen pulang.
                    </p>
                  )}

                  {hasLeaveToday && (
                    <p className="text-[11px] text-blue-600 font-semibold mt-2 text-center bg-blue-50 py-1 px-2 rounded-lg border border-blue-200/60">
                      ℹ️ Status hari ini: {todayAttendance.status}. Presensi tidak diperlukan.
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowLeaveModal(true)}
                    disabled={hasCheckedIn}
                    className="w-full mt-2 py-2 text-xs font-bold text-slate-600 hover:text-indigo-600 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition border border-dashed border-slate-300"
                    title={hasCheckedIn ? 'Tidak dapat mengajukan izin karena sudah absen masuk hari ini' : 'Ajukan Izin / Sakit'}
                  >
                    + Ajukan Izin / Sakit
                  </button>

                  {hasCheckedIn && (
                    <p className="text-[10px] text-slate-400 font-medium mt-1 text-center">
                      (Pengajuan izin tidak tersedia jika sudah melakukan absen masuk)
                    </p>
                  )}
                </div>
              );
            })()}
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
            <p className="text-xl font-black text-blue-700 mt-1">{summary.izinSakit || 0}</p>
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
                  <th className="px-6 py-3.5 text-center">Aksi Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-500" />
                      Memuat data absensi...
                    </td>
                  </tr>
                ) : attendanceList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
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
                            href={`${getBackendBaseUrl()}${a.attachment}`}
                            target="_blank"
                            className="block text-[11px] text-indigo-600 hover:underline font-bold mt-0.5"
                          >
                            Lihat Lampiran Bukti
                          </a>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => openDetailModal(a)}
                          className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Detail
                        </button>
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

        {/* Modal Detail Presensi */}
        {showDetailModal && selectedDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <CalendarCheck className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-bold text-slate-800 text-base">Rincian Detail Presensi</h3>
                </div>
                <button onClick={() => setShowDetailModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3.5 text-xs">
                {/* Tanggal & Status */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Tanggal Presensi</span>
                    <span className="font-bold text-slate-800">
                      {new Date(selectedDetail.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    selectedDetail.status === 'HADIR' ? 'bg-emerald-100 text-emerald-800' :
                    selectedDetail.status === 'TERLAMBAT' ? 'bg-amber-100 text-amber-800' :
                    selectedDetail.status === 'IZIN' ? 'bg-blue-100 text-blue-800' :
                    selectedDetail.status === 'SAKIT' ? 'bg-purple-100 text-purple-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {selectedDetail.status}
                  </span>
                </div>

                {/* Jam Masuk & Jam Pulang Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-1">
                    <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-emerald-600" /> Absen Masuk
                    </div>
                    <p className="font-mono text-base font-black text-emerald-900">
                      {selectedDetail.checkInTime ? new Date(selectedDetail.checkInTime).toLocaleTimeString('id-ID') : '-'}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100 space-y-1">
                    <div className="flex items-center gap-1.5 text-indigo-800 font-bold text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-indigo-600" /> Absen Pulang
                    </div>
                    <p className="font-mono text-base font-black text-indigo-900">
                      {selectedDetail.checkOutTime ? new Date(selectedDetail.checkOutTime).toLocaleTimeString('id-ID') : 'Belum Absen Pulang'}
                    </p>
                  </div>
                </div>

                {/* Catatan / Keterangan */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Catatan / Keterangan</span>
                  <p className="text-slate-700 font-medium">{selectedDetail.notes || 'Tidak ada catatan.'}</p>
                </div>

                {/* Lokasi GPS */}
                {(selectedDetail.latitude || selectedDetail.longitude) && (
                  <div className="p-3 bg-indigo-50/40 rounded-xl border border-indigo-100 space-y-1">
                    <span className="text-[10px] text-indigo-700 font-bold block uppercase flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Koordinat GPS Presensi
                    </span>
                    <p className="font-mono text-slate-700 text-[11px]">
                      {selectedDetail.latitude}, {selectedDetail.longitude}
                    </p>
                    <a
                      href={`https://www.google.com/maps?q=${selectedDetail.latitude},${selectedDetail.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-indigo-600 hover:underline font-bold mt-1"
                    >
                      Buka Peta Google Maps <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                {/* File Bukti / Lampiran */}
                {selectedDetail.attachment && (
                  <div className="p-3 bg-amber-50/40 rounded-xl border border-amber-100 space-y-1">
                    <span className="text-[10px] text-amber-800 font-bold block uppercase">Lampiran Surat / Bukti</span>
                    <a
                      href={`${getBackendBaseUrl()}${selectedDetail.attachment}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-amber-700 hover:underline font-bold"
                    >
                      Lihat Dokumen Surat Bukti <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              <div className="pt-2 text-right">
                <button
                  type="button"
                  onClick={() => setShowDetailModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Tutup Detail
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
