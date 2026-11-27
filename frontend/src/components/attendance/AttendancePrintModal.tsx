'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { api } from '@/lib/api';
import {
  Printer,
  X,
  Loader2,
  Calendar,
  Layers,
  ArrowUpDown,
  FileText,
} from 'lucide-react';

interface AttendancePrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: any;
  placement?: any;
}

interface MonthGroup {
  key: string; // '2026-07'
  label: string; // 'Juli 2026'
  year: number;
  month: number;
  items: any[];
  stats: {
    total: number;
    hadir: number;
    terlambat: number;
    izin: number;
    sakit: number;
    alpa: number;
    rate: number;
  };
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

  // Filter options for 6 months PKL
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL'); // 'ALL' or 'YYYY-MM'
  const [printLayout, setPrintLayout] = useState<'PER_MONTH' | 'CONTINUOUS'>('PER_MONTH');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('ASC');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen && student?.id) {
      setLoading(true);
      api
        .get(`/attendance/list?studentId=${student.id}`)
        .then((res) => {
          if (res?.success && Array.isArray(res.data)) {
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

  // Clean note string to prevent technical debug coordinates (GPS) from showing on formal printed papers
  const cleanAttendanceNotes = (item: any) => {
    if (item.status === 'SAKIT') {
      return item.notes ? item.notes.replace(/^Alasan:\s*/i, '') : 'Keterangan Sakit';
    }
    if (item.status === 'IZIN') {
      return item.notes ? item.notes.replace(/^Alasan:\s*/i, '') : 'Izin Keperluan';
    }
    if (item.status === 'ALPA') {
      return 'Tanpa Keterangan';
    }
    if (item.status === 'TERLAMBAT') {
      return 'Hadir (Terlambat)';
    }
    if (item.notes) {
      if (item.notes.includes('GPS') || item.notes.includes('Kamera')) {
        return 'Hadir Tepat Waktu';
      }
      return item.notes;
    }
    return 'Hadir Tepat Waktu';
  };

  const formatDateID = (d: string | Date) => {
    return new Date(d).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTimeID = (t: string | Date | null | undefined) => {
    if (!t) return '-';
    return (
      new Date(t).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }) + ' WIB'
    );
  };

  // Group items by Month
  const monthlyGroups: MonthGroup[] = useMemo(() => {
    const map = new Map<string, any[]>();

    attendanceList.forEach((item) => {
      const d = new Date(item.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key)!.push(item);
    });

    const groups: MonthGroup[] = [];
    map.forEach((items, key) => {
      const [y, m] = key.split('-').map(Number);
      const d = new Date(y, m - 1, 1);
      const label = d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

      // Sort items within month
      const sorted = [...items].sort((a, b) => {
        const ta = new Date(a.date).getTime();
        const tb = new Date(b.date).getTime();
        return sortOrder === 'ASC' ? ta - tb : tb - ta;
      });

      const total = sorted.length;
      const hadir = sorted.filter((a) => a.status === 'HADIR').length;
      const terlambat = sorted.filter((a) => a.status === 'TERLAMBAT').length;
      const izin = sorted.filter((a) => a.status === 'IZIN').length;
      const sakit = sorted.filter((a) => a.status === 'SAKIT').length;
      const alpa = sorted.filter((a) => a.status === 'ALPA').length;
      const rate = total > 0 ? Math.round(((hadir + terlambat) / total) * 100) : 100;

      groups.push({
        key,
        label,
        year: y,
        month: m,
        items: sorted,
        stats: { total, hadir, terlambat, izin, sakit, alpa, rate },
      });
    });

    // Sort groups chronologically
    return groups.sort((a, b) => a.key.localeCompare(b.key));
  }, [attendanceList, sortOrder]);

  // Overall statistics for all attendance
  const overallStats = useMemo(() => {
    const total = attendanceList.length;
    const hadir = attendanceList.filter((a) => a.status === 'HADIR').length;
    const terlambat = attendanceList.filter((a) => a.status === 'TERLAMBAT').length;
    const izin = attendanceList.filter((a) => a.status === 'IZIN').length;
    const sakit = attendanceList.filter((a) => a.status === 'SAKIT').length;
    const alpa = attendanceList.filter((a) => a.status === 'ALPA').length;
    const rate = total > 0 ? Math.round(((hadir + terlambat) / total) * 100) : 100;
    return { total, hadir, terlambat, izin, sakit, alpa, rate };
  }, [attendanceList]);

  // Items to display depending on filter
  const displayedGroups = useMemo(() => {
    if (selectedMonth === 'ALL') {
      return monthlyGroups;
    }
    return monthlyGroups.filter((g) => g.key === selectedMonth);
  }, [monthlyGroups, selectedMonth]);

  const allSortedContinuous = useMemo(() => {
    return [...attendanceList].sort((a, b) => {
      const ta = new Date(a.date).getTime();
      const tb = new Date(b.date).getTime();
      return sortOrder === 'ASC' ? ta - tb : tb - ta;
    });
  }, [attendanceList, sortOrder]);

  const handlePrint = () => {
    document.body.classList.add('print-attendance-active');
    window.print();
    const handleAfterPrint = () => {
      document.body.classList.remove('print-attendance-active');
      window.removeEventListener('afterprint', handleAfterPrint);
    };
    window.addEventListener('afterprint', handleAfterPrint);
    setTimeout(() => {
      document.body.classList.remove('print-attendance-active');
    }, 2000);
  };

  if (!isOpen || !mounted) return null;

  // Tanggal pengesahan (titimangsa dokumen)
  const currentDateFormatted = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Render individual A4 page sheet
  const renderSingleSheet = (
    titlePeriod: string,
    stats: typeof overallStats,
    items: any[],
    pageIndex: number,
    totalPages: number,
    isLastPage: boolean
  ) => (
    <div
      key={pageIndex}
      className={`bg-white p-6 sm:p-10 rounded-2xl border border-slate-200 shadow-sm print:shadow-none print:border-none print:p-0 text-slate-900 font-serif leading-relaxed ${
        pageIndex > 0 ? 'page-break-before-always mt-8 print:mt-0' : ''
      }`}
    >
      {/* 1. KOP SURAT RESMI KEDINASAN */}
      <div className="border-b-[3px] border-slate-900 border-double pb-3.5 mb-4 text-center relative">
        <div className="flex items-center justify-between">
          {/* Logo Tut Wuri / Lambang Pendidikan Resmi (Vector SVG) */}
          <div className="w-16 h-16 shrink-0 flex items-center justify-center">
            <svg
              viewBox="0 0 100 100"
              className="w-14 h-14 text-slate-900"
              fill="currentColor"
            >
              <polygon
                points="50,5 95,35 78,92 22,92 5,35"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                d="M50 20 L65 42 L35 42 Z"
                fill="currentColor"
              />
              <path
                d="M20 48 Q50 65 80 48 Q50 58 20 48 Z"
                fill="currentColor"
              />
              <circle cx="50" cy="74" r="8" fill="currentColor" />
            </svg>
          </div>

          {/* Teks Identitas Dinas & Sekolah */}
          <div className="flex-1 text-center px-2">
            <h4 className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider font-sans text-slate-700 leading-tight">
              Pemerintah Daerah Provinsi Jawa Barat • Dinas Pendidikan
            </h4>
            <h2 className="text-base sm:text-lg font-black uppercase tracking-tight font-sans text-slate-900 mt-0.5 leading-snug">
              SMK REKAYASA PERANGKAT LUNAK (RPL)
            </h2>
            <p className="text-[9px] sm:text-[10px] font-sans text-slate-600 font-semibold tracking-wide mt-0.5">
              KOMPETENSI KEAHLIAN: REKAYASA PERANGKAT LUNAK &amp; TEKNIK KOMPUTER JARINGAN
            </p>
            <p className="text-[9px] font-sans text-slate-600 mt-0.5">
              Jl. Pendidikan Vokasi Unggulan No. 100, Jawa Barat • Telp: (022) 7654321 • Website: pantaupkl.sch.id
            </p>
          </div>

          <div className="w-16 h-16 shrink-0 hidden sm:block opacity-0"></div>
        </div>
      </div>

      {/* 2. JUDUL DOKUMEN */}
      <div className="text-center my-3.5">
        <h3 className="text-sm sm:text-base font-black uppercase tracking-wider underline font-sans text-slate-900">
          REKAPITULASI PRESENSI KEHADIRAN SISWA PKL
        </h3>
        <p className="text-[11px] font-sans text-slate-700 mt-1 font-medium">
          Periode: <b>{titlePeriod}</b> • Tahun Pelajaran{' '}
          <b>{placement?.period?.academicYear || '2025/2026'}</b>
        </p>
      </div>

      {/* 3. IDENTITAS SISWA & PERUSAHAAN (TABEL FORMAL BERSIH) */}
      <div className="mb-4 font-sans text-xs">
        <table className="w-full border-collapse text-xs">
          <tbody>
            <tr>
              <td className="w-28 text-slate-600 py-0.5 font-medium">Nama Siswa</td>
              <td className="w-4 text-center py-0.5">:</td>
              <td className="py-0.5 font-bold text-slate-900">{student?.user?.name || '-'}</td>
              <td className="w-32 text-slate-600 py-0.5 font-medium pl-4">Tempat DUDI</td>
              <td className="w-4 text-center py-0.5">:</td>
              <td className="py-0.5 font-bold text-slate-900">
                {placement?.company?.name || initialPlacement?.company?.name || '-'}
              </td>
            </tr>
            <tr>
              <td className="text-slate-600 py-0.5 font-medium">NIS / NISN</td>
              <td className="text-center py-0.5">:</td>
              <td className="py-0.5 font-mono font-medium text-slate-800">
                {student?.nis || '-'} / {student?.nisn || '-'}
              </td>
              <td className="text-slate-600 py-0.5 font-medium pl-4">Guru Pembimbing</td>
              <td className="text-center py-0.5">:</td>
              <td className="py-0.5 text-slate-800">
                {placement?.teacher?.user?.name || initialPlacement?.teacher?.user?.name || '-'}
              </td>
            </tr>
            <tr>
              <td className="text-slate-600 py-0.5 font-medium">Kelas / Jurusan</td>
              <td className="text-center py-0.5">:</td>
              <td className="py-0.5 text-slate-800">
                {student?.className || '-'} / {student?.major || '-'}
              </td>
              <td className="text-slate-600 py-0.5 font-medium pl-4">Mentor Industri</td>
              <td className="text-center py-0.5">:</td>
              <td className="py-0.5 text-slate-800">
                {placement?.companySupervisor?.user?.name || initialPlacement?.companySupervisor?.user?.name || '-'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 4. TABEL REKAPITULASI KEHADIRAN RESMI (MENGGANTIKAN CARD BULAT WARNA-WARNI) */}
      <div className="mb-4 font-sans">
        <table className="w-full border-collapse border border-slate-400 text-center text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-400">
              <th className="border border-slate-400 px-2 py-1 text-center font-bold">Hari Kerja</th>
              <th className="border border-slate-400 px-2 py-1 text-center font-bold">Tepat Waktu</th>
              <th className="border border-slate-400 px-2 py-1 text-center font-bold">Terlambat</th>
              <th className="border border-slate-400 px-2 py-1 text-center font-bold">Izin</th>
              <th className="border border-slate-400 px-2 py-1 text-center font-bold">Sakit</th>
              <th className="border border-slate-400 px-2 py-1 text-center font-bold">Alpa</th>
              <th className="border border-slate-400 px-2 py-1 text-center font-bold">% Kehadiran</th>
            </tr>
          </thead>
          <tbody>
            <tr className="font-semibold text-slate-900 bg-white">
              <td className="border border-slate-400 px-2 py-1.5 font-mono">{stats.total} Hari</td>
              <td className="border border-slate-400 px-2 py-1.5 font-mono">{stats.hadir}</td>
              <td className="border border-slate-400 px-2 py-1.5 font-mono">{stats.terlambat}</td>
              <td className="border border-slate-400 px-2 py-1.5 font-mono">{stats.izin}</td>
              <td className="border border-slate-400 px-2 py-1.5 font-mono">{stats.sakit}</td>
              <td className="border border-slate-400 px-2 py-1.5 font-mono">{stats.alpa}</td>
              <td className="border border-slate-400 px-2 py-1.5 font-mono font-bold">
                {stats.rate}%
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 5. TABEL RINCIAN PRESENSI HARIAN */}
      <div className="mb-5 font-sans">
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-900 font-bold border-b border-slate-400">
              <th className="border border-slate-400 px-2 py-1 text-center w-8">No</th>
              <th className="border border-slate-400 px-3 py-1 text-left w-44">Hari, Tanggal</th>
              <th className="border border-slate-400 px-2 py-1 text-center w-24">Jam Masuk</th>
              <th className="border border-slate-400 px-2 py-1 text-center w-24">Jam Pulang</th>
              <th className="border border-slate-400 px-2 py-1 text-center w-24">Status</th>
              <th className="border border-slate-400 px-3 py-1 text-left">Catatan / Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="border border-slate-400 px-4 py-8 text-center text-slate-500 italic">
                  Tidak ada catatan presensi pada periode ini.
                </td>
              </tr>
            ) : (
              items.map((item, idx) => {
                const dateFormatted = formatDateID(item.date);
                const checkInStr = formatTimeID(item.checkInTime);
                const checkOutStr = formatTimeID(item.checkOutTime);
                const cleanNote = cleanAttendanceNotes(item);

                return (
                  <tr key={item.id} className="hover:bg-slate-50/50 break-inside-avoid">
                    <td className="border border-slate-400 px-2 py-1 text-center font-mono text-[11px]">
                      {idx + 1}
                    </td>
                    <td className="border border-slate-400 px-3 py-1 font-medium text-slate-900 text-[11px]">
                      {dateFormatted}
                    </td>
                    <td className="border border-slate-400 px-2 py-1 text-center font-mono text-slate-800 text-[11px]">
                      {checkInStr}
                    </td>
                    <td className="border border-slate-400 px-2 py-1 text-center font-mono text-slate-800 text-[11px]">
                      {checkOutStr}
                    </td>
                    <td className="border border-slate-400 px-2 py-1 text-center font-bold text-[11px]">
                      {item.status}
                    </td>
                    <td className="border border-slate-400 px-3 py-1 text-slate-700 text-[11px]">
                      {cleanNote}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 6. LEMBAR PENGESAHAN & TANDA TANGAN */}
      {isLastPage && (
        <div className="pt-2 font-sans text-xs break-inside-avoid">
          {/* Titimangsa Tempat & Tanggal */}
          <div className="flex justify-end mb-2 pr-8 text-slate-800 text-[11px]">
            <p>
              Ditetapkan di: <b>{placement?.company?.city || 'Bandung'}</b>, pada {currentDateFormatted}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-center">
            {/* Tanda Tangan Guru Pembimbing Sekolah */}
            <div className="space-y-16">
              <div>
                <p className="text-[11px] text-slate-600">Mengetahui,</p>
                <p className="font-bold text-slate-900 uppercase">Guru Pembimbing Sekolah</p>
              </div>
              <div>
                <p className="font-bold underline text-slate-900">
                  {placement?.teacher?.user?.name || initialPlacement?.teacher?.user?.name || 'Hendra Wijaya, S.Kom.'}
                </p>
                <p className="text-[10px] text-slate-600 font-mono">
                  {placement?.teacher?.nip ? `NIP. ${placement.teacher.nip}` : 'NIP. .....................................'}
                </p>
              </div>
            </div>

            {/* Tanda Tangan Pembimbing Industri (DUDI) */}
            <div className="space-y-16">
              <div>
                <p className="text-[11px] text-slate-600">Divalidasi Oleh,</p>
                <p className="font-bold text-slate-900 uppercase">Pembimbing Lapangan (DUDI)</p>
              </div>
              <div>
                <p className="font-bold underline text-slate-900">
                  {placement?.companySupervisor?.user?.name || initialPlacement?.companySupervisor?.user?.name || 'Mentor Industri'}
                </p>
                <p className="text-[10px] text-slate-600 font-medium">
                  {placement?.company?.name || initialPlacement?.company?.name || 'Mitra Industri DUDI'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Page Numbering Footer */}
      <div className="mt-6 pt-2 border-t border-slate-200 text-right text-[10px] text-slate-400 font-sans">
        Lembar {pageIndex + 1} dari {totalPages} • SIM PKL SMK Rekayasa Perangkat Lunak
      </div>
    </div>
  );

  const modalContent = (
    <div className="attendance-portal-container fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full my-auto flex flex-col max-h-[94vh] overflow-hidden">
        {/* Top Control Bar (Never Printed - no-print) */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 no-print shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-[#00695C] border border-teal-200/80 flex items-center justify-center font-bold">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">Cetak Riwayat Presensi Resmi</h3>
              <p className="text-[11px] text-slate-500 font-medium">
                {student?.user?.name || 'Siswa'} • {student?.className || 'Kelas'} • Total {attendanceList.length} Log
              </p>
            </div>
          </div>

          {/* Controls: Filter Periode & Layout */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Filter Bulan Dropdown */}
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-2.5 py-1.5 rounded-xl shadow-2xs text-xs">
              <Calendar className="w-3.5 h-3.5 text-[#00695C]" />
              <span className="text-[11px] font-bold text-slate-500">Periode:</span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent font-bold text-slate-800 text-xs focus:outline-none cursor-pointer"
              >
                <option value="ALL">Semua Riwayat ({monthlyGroups.length} Bulan PKL)</option>
                {monthlyGroups.map((g) => (
                  <option key={g.key} value={g.key}>
                    Bulan {g.label} ({g.items.length} Hari)
                  </option>
                ))}
              </select>
            </div>

            {/* Layout Mode Toggle (Jika Semua Bulan dipilih) */}
            {selectedMonth === 'ALL' && monthlyGroups.length > 1 && (
              <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-xl shadow-2xs text-xs">
                <button
                  type="button"
                  onClick={() => setPrintLayout('PER_MONTH')}
                  className={`px-2 py-1 rounded-lg font-bold text-[11px] transition cursor-pointer flex items-center gap-1 ${
                    printLayout === 'PER_MONTH'
                      ? 'bg-teal-50 text-[#00695C] border border-teal-200'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="Mencetak 1 halaman A4 tersendiri untuk setiap bulan (Sangat Rapi & Resmi)"
                >
                  <Layers className="w-3 h-3" /> 1 Lembar / Bulan
                </button>
                <button
                  type="button"
                  onClick={() => setPrintLayout('CONTINUOUS')}
                  className={`px-2 py-1 rounded-lg font-bold text-[11px] transition cursor-pointer flex items-center gap-1 ${
                    printLayout === 'CONTINUOUS'
                      ? 'bg-teal-50 text-[#00695C] border border-teal-200'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="Mencetak seluruh baris secara bersambung"
                >
                  <FileText className="w-3 h-3" /> Bersambung
                </button>
              </div>
            )}

            {/* Urutan Tanggal */}
            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'ASC' ? 'DESC' : 'ASC'))}
              className="px-2.5 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-2xs cursor-pointer"
              title={sortOrder === 'ASC' ? 'Urutan: Tanggal 1 ke 31 (Standar Arsip)' : 'Urutan: Tanggal Terbaru ke Terlama'}
            >
              <ArrowUpDown className="w-3 h-3 text-slate-400" />
              <span>{sortOrder === 'ASC' ? 'Tgl 1 → 31' : 'Terbaru'}</span>
            </button>

            {/* Tombol Cetak / PDF */}
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 cursor-pointer active:scale-95"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak / Simpan PDF
            </button>

            {/* Tombol Tutup */}
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-xl transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Document Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100/60 print:bg-white print:p-0 print:overflow-visible">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin text-[#00695C]" />
              <p className="text-xs font-bold font-sans">Menyiapkan lembar riwayat presensi resmi...</p>
            </div>
          ) : (
            <div id="attendance-printable-sheet" className="space-y-6 print:space-y-0">
              {/* Skenario 1: Satu Bulan Tertentu Dipilih (Pas 1 Lembar A4) */}
              {selectedMonth !== 'ALL' && displayedGroups.length > 0 && (
                renderSingleSheet(
                  `Bulan ${displayedGroups[0].label}`,
                  displayedGroups[0].stats,
                  displayedGroups[0].items,
                  0,
                  1,
                  true
                )
              )}

              {/* Skenario 2: Semua Bulan Dipilih & Mode "1 Lembar / Bulan" (Rekomendasi) */}
              {selectedMonth === 'ALL' && printLayout === 'PER_MONTH' && monthlyGroups.length > 0 && (
                monthlyGroups.map((group, idx) =>
                  renderSingleSheet(
                    `Bulan ${group.label}`,
                    group.stats,
                    group.items,
                    idx,
                    monthlyGroups.length,
                    true // Setiap lembar bulanan memiliki tanda tangan resmi di bawahnya
                  )
                )
              )}

              {/* Skenario 3: Semua Bulan Dipilih & Mode Bersambung (Continuous) */}
              {selectedMonth === 'ALL' && printLayout === 'CONTINUOUS' && (
                renderSingleSheet(
                  `Semester Genap (Seluruh ${monthlyGroups.length} Bulan PKL)`,
                  overallStats,
                  allSortedContinuous,
                  0,
                  1,
                  true
                )
              )}

              {/* Jika Belum Ada Data */}
              {attendanceList.length === 0 && (
                <div className="bg-white p-12 text-center text-slate-400 rounded-2xl border border-slate-200">
                  <p className="text-sm font-bold font-sans">Belum ada data presensi yang tercatat untuk siswa ini.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
