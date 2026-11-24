'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { api } from '@/lib/api';
import {
  Printer,
  Download,
  X,
  Loader2,
  Calendar,
  Building2,
  User,
  GraduationCap,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
} from 'lucide-react';

interface AttendancePrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: any;
  placement?: any;
}

export const AttendancePrintModal: React.FC<AttendancePrintModalProps> = ({
  isOpen,
  onClose,
  student,
  placement: initialPlacement,
}) => {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [attendanceList, setAttendanceList] = useState<any[]>([]);
  const [placement, setPlacement] = useState<any>(initialPlacement || null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen && student?.id) {
      setLoading(true);
      api
        .get(`/attendance/list?studentId=${student.id}`)
        .then((res) => {
          if (res?.success && res.data) {
            setAttendanceList(res.data);
            if (!placement && res.data.length > 0 && res.data[0].placement) {
              setPlacement(res.data[0].placement);
            }
          }
        })
        .catch((err) => {
          console.error('Failed to fetch attendance history:', err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isOpen, student?.id]);

  if (!isOpen || !mounted) return null;

  // Calculate statistics
  const totalDays = attendanceList.length;
  const hadir = attendanceList.filter((a) => a.status === 'HADIR').length;
  const terlambat = attendanceList.filter((a) => a.status === 'TERLAMBAT').length;
  const izin = attendanceList.filter((a) => a.status === 'IZIN').length;
  const sakit = attendanceList.filter((a) => a.status === 'SAKIT').length;
  const alpa = attendanceList.filter((a) => a.status === 'ALPA').length;
  const attendanceRate =
    totalDays > 0 ? Math.round(((hadir + terlambat) / totalDays) * 100) : 100;

  const handlePrint = () => {
    document.body.classList.add('print-attendance-active');
    window.print();
    // Remove class after print dialog closes
    const handleAfterPrint = () => {
      document.body.classList.remove('print-attendance-active');
      window.removeEventListener('afterprint', handleAfterPrint);
    };
    window.addEventListener('afterprint', handleAfterPrint);
    // Fallback timeout in case afterprint does not fire
    setTimeout(() => {
      document.body.classList.remove('print-attendance-active');
    }, 2000);
  };

  const modalContent = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full my-auto flex flex-col max-h-[92vh] overflow-hidden">
        {/* Top Control Bar (Never Printed) */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between no-print shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center font-bold">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">Cetak Riwayat Presensi Siswa</h3>
              <p className="text-[11px] text-slate-500 font-medium">
                {student?.user?.name || 'Siswa'} • {student?.className || 'Kelas'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 cursor-pointer active:scale-95"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak / Simpan PDF
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-xl transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Document Sheet */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100/50 print:bg-white print:p-0 print:overflow-visible">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin text-[#00695C]" />
              <p className="text-xs font-bold">Menyiapkan lembar riwayat presensi resmi...</p>
            </div>
          ) : (
            <div
              id="attendance-printable-sheet"
              className="bg-white p-6 sm:p-10 rounded-2xl border border-slate-200 shadow-sm print:shadow-none print:border-none print:p-0 text-slate-900 font-sans"
            >
              {/* Kop Resmi Sekolah */}
              <div className="border-b-2 border-slate-900 pb-3 text-center">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-600">
                  Pemerintah Daerah Provinsi Jawa Barat • Dinas Pendidikan
                </h4>
                <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-slate-900 mt-0.5">
                  SMK REKAYASA PERANGKAT LUNAK (RPL)
                </h2>
                <p className="text-[10px] text-slate-600 mt-0.5 font-medium">
                  Jl. Pendidikan Vokasi Unggulan No. 100 • Telp: (022) 7654321 • Website: pantaupkl.sch.id
                </p>
              </div>

              {/* Document Title */}
              <div className="text-center my-4">
                <h3 className="text-sm sm:text-base font-black uppercase tracking-wider underline text-slate-900">
                  REKAPITULASI &amp; RIWAYAT PRESENSI KEHADIRAN SISWA PKL
                </h3>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Tahun Pelajaran: <b>{placement?.period?.academicYear || '2026/2027'}</b> (
                  {placement?.period?.name || 'Semester PKL'})
                </p>
              </div>

              {/* Student Identity Information */}
              <div className="mb-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-4">
                  <div className="flex">
                    <span className="text-slate-500 w-32 shrink-0">Nama Siswa</span>
                    <span className="text-slate-800 font-bold">: {student?.user?.name || '-'}</span>
                  </div>
                  <div className="flex">
                    <span className="text-slate-500 w-32 shrink-0">Tempat DUDI</span>
                    <span className="text-[#00695C] font-bold">
                      : {placement?.company?.name || initialPlacement?.company?.name || '-'}
                    </span>
                  </div>
                  <div className="flex">
                    <span className="text-slate-500 w-32 shrink-0">NIS / NISN</span>
                    <span className="text-slate-800 font-mono font-bold">
                      : {student?.nis || '-'} / {student?.nisn || '-'}
                    </span>
                  </div>
                  <div className="flex">
                    <span className="text-slate-500 w-32 shrink-0">Guru Pembimbing</span>
                    <span className="text-slate-800 font-medium">
                      : {placement?.teacher?.user?.name || initialPlacement?.teacher?.user?.name || '-'}
                    </span>
                  </div>
                  <div className="flex">
                    <span className="text-slate-500 w-32 shrink-0">Kelas / Jurusan</span>
                    <span className="text-slate-800 font-medium">
                      : {student?.className || '-'} / {student?.major || '-'}
                    </span>
                  </div>
                  <div className="flex">
                    <span className="text-slate-500 w-32 shrink-0">Mentor Industri</span>
                    <span className="text-slate-800 font-medium">
                      : {placement?.companySupervisor?.user?.name || initialPlacement?.companySupervisor?.user?.name || '-'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Summary Stats Badges */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-4 text-center">
                <div className="bg-slate-50 border border-slate-200 p-2 rounded-xl">
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">Total Log</span>
                  <span className="text-base font-black text-slate-800">{totalDays}</span>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 p-2 rounded-xl">
                  <span className="text-[9px] font-bold text-emerald-700 uppercase block">Tepat Waktu</span>
                  <span className="text-base font-black text-emerald-800">{hadir}</span>
                </div>
                <div className="bg-amber-50 border border-amber-200 p-2 rounded-xl">
                  <span className="text-[9px] font-bold text-amber-700 uppercase block">Terlambat</span>
                  <span className="text-base font-black text-amber-800">{terlambat}</span>
                </div>
                <div className="bg-sky-50 border border-sky-200 p-2 rounded-xl">
                  <span className="text-[9px] font-bold text-sky-700 uppercase block">Izin / Sakit</span>
                  <span className="text-base font-black text-sky-800">{izin + sakit}</span>
                </div>
                <div className="bg-rose-50 border border-rose-200 p-2 rounded-xl">
                  <span className="text-[9px] font-bold text-rose-700 uppercase block">Alpa</span>
                  <span className="text-base font-black text-rose-800">{alpa}</span>
                </div>
                <div className="bg-teal-50 border border-teal-200 p-2 rounded-xl">
                  <span className="text-[9px] font-bold text-teal-800 uppercase block">% Kehadiran</span>
                  <span className="text-base font-black text-[#00695C]">{attendanceRate}%</span>
                </div>
              </div>

              {/* Attendance Table */}
              <div className="mb-6">
                <table className="w-full border-collapse border border-slate-300 text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-800 font-bold">
                      <th className="border border-slate-300 px-2 py-1.5 text-center w-8">No</th>
                      <th className="border border-slate-300 px-3 py-1.5 text-left">Hari, Tanggal</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-center w-24">Jam Masuk</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-center w-24">Jam Pulang</th>
                      <th className="border border-slate-300 px-2 py-1.5 text-center w-28">Status</th>
                      <th className="border border-slate-300 px-3 py-1.5 text-left">Catatan / Keterangan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceList.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="border border-slate-300 px-4 py-8 text-center text-slate-400">
                          Belum ada catatan presensi untuk siswa ini.
                        </td>
                      </tr>
                    ) : (
                      attendanceList.map((item, idx) => {
                        const dateFormatted = new Date(item.date).toLocaleDateString('id-ID', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        });
                        const checkInStr = item.checkInTime
                          ? new Date(item.checkInTime).toLocaleTimeString('id-ID', {
                              hour: '2-digit',
                              minute: '2-digit',
                            }) + ' WIB'
                          : '-';
                        const checkOutStr = item.checkOutTime
                          ? new Date(item.checkOutTime).toLocaleTimeString('id-ID', {
                              hour: '2-digit',
                              minute: '2-digit',
                            }) + ' WIB'
                          : '-';

                        return (
                          <tr key={item.id} className="hover:bg-slate-50/50 break-inside-avoid">
                            <td className="border border-slate-300 px-2 py-1 text-center font-mono">
                              {idx + 1}
                            </td>
                            <td className="border border-slate-300 px-3 py-1 font-medium text-slate-900">
                              {dateFormatted}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-center font-mono text-slate-700">
                              {checkInStr}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-center font-mono text-slate-700">
                              {checkOutStr}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 text-center">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  item.status === 'HADIR'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : item.status === 'TERLAMBAT'
                                    ? 'bg-amber-100 text-amber-800'
                                    : item.status === 'IZIN' || item.status === 'SAKIT'
                                    ? 'bg-sky-100 text-sky-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {item.status}
                              </span>
                            </td>
                            <td className="border border-slate-300 px-3 py-1 text-slate-600 text-[11px]">
                              {item.notes || '-'}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-8 pt-4 font-sans text-xs break-inside-avoid">
                <div className="text-center space-y-16">
                  <div>
                    <p className="text-[11px] text-slate-500">Mengetahui,</p>
                    <p className="font-bold text-slate-800">Guru Pembimbing Sekolah</p>
                  </div>
                  <div>
                    <p className="font-bold underline text-slate-900">
                      {placement?.teacher?.user?.name || initialPlacement?.teacher?.user?.name || 'Guru Pembimbing'}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono">NIP. -</p>
                  </div>
                </div>

                <div className="text-center space-y-16">
                  <div>
                    <p className="text-[11px] text-slate-500">Divalidasi Oleh,</p>
                    <p className="font-bold text-slate-800">Pembimbing DUDI / Industri</p>
                  </div>
                  <div>
                    <p className="font-bold underline text-slate-900">
                      {placement?.companySupervisor?.user?.name || initialPlacement?.companySupervisor?.user?.name || 'Mentor Industri'}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {placement?.company?.name || initialPlacement?.company?.name || 'Mitra Industri'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
