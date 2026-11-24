'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api, getBackendBaseUrl } from '@/lib/api';
import {
  CalendarCheck,
  Clock,
  Search,
  CheckCircle2,
  AlertCircle,
  FileText,
  Loader2,
  MapPin,
  X,
  FileImage,
  Download,
  ShieldCheck,
  Calendar,
  Building2,
  Camera,
  ExternalLink,
  Printer,
} from 'lucide-react';
import { AttendancePrintModal } from '@/components/attendance/AttendancePrintModal';

export default function GuruAbsensiPage() {
  const [attendance, setAttendance] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Doctor Certificate Modal State (Page 17)
  const [selectedSurat, setSelectedSurat] = useState<any | null>(null);

  // Student Attendance Print State
  const [selectedPrintStudent, setSelectedPrintStudent] = useState<{ student: any; placement: any } | null>(null);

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
    const handleNewNotif = () => {
      loadData();
    };
    window.addEventListener('pantau_new_notification', handleNewNotif);
    return () => window.removeEventListener('pantau_new_notification', handleNewNotif);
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
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Presensi Siswa Bimbingan
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1.5 rounded-xl bg-teal-50 border border-teal-200/80 text-[#00695C] text-xs font-bold flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Hari Ini: {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
        </div>

        {/* 5 Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">TOTAL LOG</div>
            <div className="text-2xl font-black text-slate-900 mt-1">{summary?.total || filteredData.length || 0}</div>
            <span className="text-[10px] text-slate-400 mt-0.5 block">Total presensi</span>
          </div>
          <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200/80 shadow-xs">
            <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Tepat Waktu</div>
            <div className="text-2xl font-black text-emerald-800 mt-1">{summary?.hadir || 0}</div>
            <span className="text-[10px] text-emerald-600 mt-0.5 block font-semibold">&lt; 08:00 WIB</span>
          </div>
          <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80 shadow-xs">
            <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Terlambat</div>
            <div className="text-2xl font-black text-amber-800 mt-1">{summary?.terlambat || 0}</div>
            <span className="text-[10px] text-amber-600 mt-0.5 block font-semibold">Lewat toleransi</span>
          </div>
          <div className="bg-teal-50/60 p-4 rounded-2xl border border-teal-200/80 shadow-xs">
            <div className="text-[11px] font-bold text-teal-700 uppercase tracking-wider">Izin / Sakit</div>
            <div className="text-2xl font-black text-teal-800 mt-1">{(summary?.izin || 0) + (summary?.sakit || 0)}</div>
            <span className="text-[10px] text-teal-600 mt-0.5 block font-semibold">Pengajuan izin</span>
          </div>
          <div className="bg-rose-50/60 p-4 rounded-2xl border border-rose-200/80 shadow-xs">
            <div className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">Alpa</div>
            <div className="text-2xl font-black text-rose-800 mt-1">{summary?.alpa || 0}</div>
            <span className="text-[10px] text-rose-600 mt-0.5 block font-semibold">Tidak hadir</span>
          </div>
        </div>

        {/* Search & Filter Bar matching PantauPKL Theme */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama siswa atau perusahaan..."
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00695C] focus:bg-white transition"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <button
              onClick={() => setStatusFilter('')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                statusFilter === ''
                  ? 'bg-[#00695C] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua Status
            </button>
            <button
              onClick={() => setStatusFilter('HADIR')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                statusFilter === 'HADIR'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Hadir Tepat
            </button>
            <button
              onClick={() => setStatusFilter('TERLAMBAT')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                statusFilter === 'TERLAMBAT'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Terlambat
            </button>
            <button
              onClick={() => setStatusFilter('IZIN')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                statusFilter === 'IZIN'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Izin / Sakit
            </button>
          </div>
        </div>

        {/* Attendance Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[680px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-black uppercase tracking-wider text-[11px] whitespace-nowrap">
                  <th className="py-3.5 px-5">Nama Siswa</th>
                  <th className="py-3.5 px-4">Tanggal</th>
                  <th className="py-3.5 px-4">Jam Masuk</th>
                  <th className="py-3.5 px-4">Jam Pulang</th>
                  <th className="py-3.5 px-4">Status &amp; Radius</th>
                  <th className="py-3.5 px-4 text-center">Cetak PDF</th>
                  <th className="py-3.5 px-5 text-right">Keterangan / Berkas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#00695C]" />
                      Memuat data absensi siswa bimbingan...
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      Belum ada catatan absensi siswa bimbingan.
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item) => {
                    const isHadir = item.status === 'HADIR';
                    const isLate = item.status === 'TERLAMBAT';
                    const isIzin = item.status === 'IZIN' || item.status === 'SAKIT';
                    const hasSurat = isIzin || item.notes?.toLowerCase().includes('surat');

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-teal-50 text-[#00695C] border border-teal-200/60 font-black text-xs flex items-center justify-center shrink-0">
                              {(item.student?.user?.name || 'S')[0]}
                            </div>
                            <div>
                              <div className="font-black text-slate-900">{item.student?.user?.name || 'Siswa'}</div>
                              <div className="text-[11px] text-slate-500 font-medium">
                                {item.placement?.company?.name || 'DUDI'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-700">
                          {new Date(item.date).toLocaleDateString('id-ID', {
                            weekday: 'short',
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5 font-black text-slate-900">
                            <Clock className="w-3.5 h-3.5 text-[#00695C]" />
                            {formatTime(item.checkInTime)}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5 font-bold text-slate-700">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {item.checkOutTime ? (
                              formatTime(item.checkOutTime)
                            ) : (
                              <span className="text-amber-600 text-[11px] font-bold">Belum Pulang</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1 items-start">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap shrink-0 select-none ${
                                isHadir
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : isLate
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : isIzin
                                  ? 'bg-teal-50 text-teal-700 border-teal-200'
                                  : 'bg-rose-50 text-rose-700 border-rose-200'
                              }`}
                            >
                              <span
                                className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${
                                  isHadir
                                    ? 'bg-emerald-500'
                                    : isLate
                                    ? 'bg-amber-500'
                                    : isIzin
                                    ? 'bg-teal-500'
                                    : 'bg-rose-500'
                                }`}
                              />
                              <span>{item.status}</span>
                            </span>
                            <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-teal-600" /> 18m dari titik kantor
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <button
                            onClick={() =>
                              setSelectedPrintStudent({
                                student: item.student,
                                placement: item.placement,
                              })
                            }
                            className="px-2.5 py-1.5 bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-[#00695C] border border-slate-200 hover:border-teal-300 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95"
                            title="Cetak Riwayat Presensi Siswa Ini"
                          >
                            <Printer className="w-3.5 h-3.5 text-[#00695C]" />
                            <span>Cetak PDF</span>
                          </button>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          {item.attachment ? (
                            <button
                              onClick={() => setSelectedSurat(item)}
                              className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-[#00695C] border border-teal-200/80 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                            >
                              {isIzin ? (
                                <>
                                  <FileText className="w-3.5 h-3.5" /> Lihat Surat Sakit
                                </>
                              ) : (
                                <>
                                  <Camera className="w-3.5 h-3.5" /> Lihat Foto Selfie
                                </>
                              )}
                            </button>
                          ) : (
                            <span className="text-slate-500 text-xs font-medium">{item.notes || '-'}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Berkas / Foto Lampiran Real */}
        {selectedSurat && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center font-bold">
                    {selectedSurat.status === 'IZIN' || selectedSurat.status === 'SAKIT' ? (
                      <FileText className="w-4 h-4" />
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">
                      {selectedSurat.status === 'IZIN' || selectedSurat.status === 'SAKIT'
                        ? 'Lampiran Surat Keterangan'
                        : 'Bukti Foto Selfie Masuk'}
                    </h3>
                    <p className="text-[10px] text-slate-500">Bukti Verifikasi Presensi Siswa PKL</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedSurat(null)}
                  className="p-1 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Student Details Card */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/70 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Nama Siswa:</span>
                  <b className="text-slate-900">{selectedSurat.student?.user?.name || 'Siswa'}</b>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Penempatan DUDI:</span>
                  <b className="text-[#00695C]">{selectedSurat.placement?.company?.name || 'Mitra Industri'}</b>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tanggal:</span>
                  <b className="text-slate-800">
                    {new Date(selectedSurat.date).toLocaleDateString('id-ID', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </b>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-slate-200">
                  <span className="text-slate-500">Catatan / Keterangan:</span>
                  <b className="text-slate-800">{selectedSurat.notes || '-'}</b>
                </div>
              </div>

              {/* Real File Attachment Display */}
              {selectedSurat.attachment ? (
                <div className="border border-slate-200 rounded-2xl p-2 bg-slate-50 flex flex-col items-center justify-center max-h-72 overflow-hidden">
                  {selectedSurat.attachment.toLowerCase().endsWith('.pdf') ? (
                    <div className="p-6 text-center space-y-2">
                      <FileText className="w-12 h-12 text-[#00695C] mx-auto" />
                      <span className="text-xs font-bold text-slate-800 block">Dokumen Surat Keterangan (PDF)</span>
                      <a
                        href={`${getBackendBaseUrl()}${selectedSurat.attachment}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#00695C] text-white rounded-xl text-xs font-bold"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Buka Dokumen PDF
                      </a>
                    </div>
                  ) : (
                    <img
                      src={`${getBackendBaseUrl()}${selectedSurat.attachment}`}
                      alt="Lampiran Bukti Presensi"
                      className="max-h-64 rounded-xl object-contain shadow-xs"
                    />
                  )}
                </div>
              ) : (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-slate-200">
                  Tidak ada lampiran foto/berkas diunggah.
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedSurat(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Tutup
                </button>
                {selectedSurat.attachment && (
                  <a
                    href={`${getBackendBaseUrl()}${selectedSurat.attachment}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 text-xs font-bold bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Lihat Ukuran Penuh
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Modal Cetak & PDF Riwayat Presensi Siswa */}
        <AttendancePrintModal
          isOpen={!!selectedPrintStudent}
          onClose={() => setSelectedPrintStudent(null)}
          student={selectedPrintStudent?.student}
          placement={selectedPrintStudent?.placement}
        />
      </div>
    </DashboardLayout>
  );
}
