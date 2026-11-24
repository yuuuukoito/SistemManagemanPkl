'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api, getApiBaseUrl } from '@/lib/api';
import { useToast } from '@/lib/toastContext';
import {
  FileText,
  Download,
  Printer,
  Search,
  Loader2,
  Award,
  CheckCircle2,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Clock,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { AdminEditAssessmentModal } from '@/components/admin/AdminEditAssessmentModal';
import { AdminGlobalRubricModal } from '@/components/admin/AdminGlobalRubricModal';

export default function AdminLaporanPage() {
  const { showToast } = useToast();
  const [recapData, setRecapData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterMajor, setFilterMajor] = useState('');
  const [filterPredicate, setFilterPredicate] = useState('');
  const [sortOrder, setSortOrder] = useState<'alpha-asc' | 'alpha-desc' | 'score-desc' | 'score-asc'>('alpha-asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEditPlacement, setSelectedEditPlacement] = useState<any | null>(null);
  const [showGlobalRubricModal, setShowGlobalRubricModal] = useState(false);
  const ITEMS_PER_PAGE = 32;

  const loadRecap = async () => {
    setLoading(true);
    const res = await api.get('/reports/recap');
    if (res.success && Array.isArray(res.data)) {
      setRecapData(res.data);
    } else {
      setRecapData([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadRecap();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterMajor, filterPredicate, sortOrder]);

  // Dynamic distinct majors from recap data
  const availableMajors = Array.from(
    new Set(recapData.map((r) => r.major).filter(Boolean))
  ).sort();

  // Metrics computation from real data
  const totalStudents = recapData.length;
  const scoredList = recapData.filter(
    (r) =>
      (r.scores?.finalScore && r.scores.finalScore > 0) ||
      (r.finalScore && r.finalScore !== '-' && parseFloat(r.finalScore) > 0)
  );

  const avgScoreNum =
    scoredList.length > 0
      ? scoredList.reduce((acc, curr) => {
          const sc = curr.scores?.finalScore ?? (parseFloat(curr.finalScore) || 0);
          return acc + sc;
        }, 0) / scoredList.length
      : 0;

  const avgScoreFormatted = avgScoreNum > 0 ? avgScoreNum.toFixed(1) : '0';
  const avgPredicate =
    avgScoreNum >= 90
      ? 'A'
      : avgScoreNum >= 80
      ? 'B'
      : avgScoreNum >= 70
      ? 'C'
      : avgScoreNum > 0
      ? 'D'
      : '-';

  const avgPredicateLabel =
    avgScoreNum >= 90
      ? 'SANGAT BAIK'
      : avgScoreNum >= 80
      ? 'BAIK'
      : avgScoreNum >= 70
      ? 'CUKUP'
      : avgScoreNum > 0
      ? 'PERLU EVALUASI'
      : 'BELUM DINILAI';

  const dudiSubmittedCount = recapData.filter(
    (r) =>
      r.hasCompanyScore ||
      (r.scores?.companyScore && r.scores.companyScore > 0) ||
      (r.dudiScore && r.dudiScore !== '-' && parseFloat(r.dudiScore) > 0)
  ).length;

  const totalPossibleDays = recapData.reduce((acc, curr) => acc + (curr.attendance?.total || 0), 0);
  const totalPresentDays = recapData.reduce(
    (acc, curr) => acc + ((curr.attendance?.hadir || 0) + (curr.attendance?.terlambat || 0)),
    0
  );
  const avgAttendancePct =
    totalPossibleDays > 0 ? Math.round((totalPresentDays / totalPossibleDays) * 100) : 0;
  const avgPresentDays =
    recapData.length > 0 ? Math.round(totalPresentDays / recapData.length) : 0;
  const avgTotalDays =
    recapData.length > 0 ? Math.round(totalPossibleDays / recapData.length) : 0;

  // Filtered dataset
  const filteredData = recapData.filter((r) => {
    const term = search.toLowerCase();
    const matchSearch =
      (r.studentName && r.studentName.toLowerCase().includes(term)) ||
      (r.nis && r.nis.toLowerCase().includes(term)) ||
      (r.companyName && r.companyName.toLowerCase().includes(term));

    const matchMajor = !filterMajor || r.major === filterMajor;

    const rPredicate = r.predicateBadge || r.predicate || (r.scores?.predicate ?? '-');
    const matchPredicate =
      !filterPredicate ||
      (filterPredicate === 'NONE' ? rPredicate === '-' : rPredicate === filterPredicate);

    return matchSearch && matchMajor && matchPredicate;
  });

  // Sorting
  const sortedData = [...filteredData].sort((a, b) => {
    const nameA = (a.studentName || '').trim().toLowerCase();
    const nameB = (b.studentName || '').trim().toLowerCase();
    const scoreA = a.scores?.finalScore ?? (parseFloat(a.finalScore) || 0);
    const scoreB = b.scores?.finalScore ?? (parseFloat(b.finalScore) || 0);

    if (sortOrder === 'alpha-asc') return nameA.localeCompare(nameB, 'id', { sensitivity: 'base' });
    if (sortOrder === 'alpha-desc') return nameB.localeCompare(nameA, 'id', { sensitivity: 'base' });
    if (sortOrder === 'score-desc') return scoreB - scoreA;
    if (sortOrder === 'score-asc') return scoreA - scoreB;
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedData.length / ITEMS_PER_PAGE) || 1;
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, sortedData.length);
  const paginatedData = sortedData.slice(startIndex, endIndex);

  const handleDownloadPdf = (placementId: number) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
    const apiUrl = getApiBaseUrl();
    window.open(`${apiUrl}/reports/pdf/${placementId}${token ? `?token=${token}` : ''}`, '_blank');
  };

  const handleExportExcel = () => {
    if (recapData.length === 0) {
      showToast('warning', 'Tidak ada data rekapitulasi untuk diekspor.', 3500);
      return;
    }
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
    const apiUrl = getApiBaseUrl();
    window.open(`${apiUrl}/reports/excel${token ? `?token=${token}` : ''}`, '_blank');
  };

  const handleExportCsv = () => {
    if (recapData.length === 0) {
      showToast('warning', 'Tidak ada data rekapitulasi untuk diekspor.', 3500);
      return;
    }

    const headers = [
      'No',
      'NIS',
      'Nama Siswa',
      'Kelas',
      'Jurusan',
      'Mitra Perusahaan (DUDI)',
      'Divisi',
      'Kehadiran (%)',
      'Hari Hadir',
      'Jurnal Disetujui',
      'Nilai Sekolah (40%)',
      'Nilai DUDI (60%)',
      'Nilai Akhir',
      'Predikat',
    ];

    const rows = sortedData.map((r, i) => [
      i + 1,
      `"${r.nis || ''}"`,
      `"${(r.studentName || '').replace(/"/g, '""')}"`,
      `"${r.className || ''}"`,
      `"${r.major || ''}"`,
      `"${(r.companyName || '').replace(/"/g, '""')}"`,
      `"${(r.division || '').replace(/"/g, '""')}"`,
      `"${r.attendanceRate || '0%'}"`,
      `"${r.attendanceDays || '0'}"`,
      `"${r.journalCount || '0'}"`,
      `"${r.schoolScore || '-'}"`,
      `"${r.dudiScore || '-'}"`,
      `"${r.finalScore || '-'}"`,
      `"${r.predicateBadge || r.predicate || '-'}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Rekap_Nilai_PKL_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        {/* Title & Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Laporan Nilai PKL
            </h1>
          </div>
          <div className="flex items-center gap-2.5 no-print flex-wrap">
            <button
              onClick={() => setShowGlobalRubricModal(true)}
              className="px-4 py-2.5 bg-teal-50 hover:bg-teal-100 text-[#00695C] border border-teal-200/80 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-2xs cursor-pointer active:scale-95"
              title="Atur standar aspek penilaian sekolah & industri secara serentak ke semua siswa"
            >
              <SlidersHorizontal className="w-4 h-4" /> Atur Rubrik (Semua Siswa)
            </button>
            <button
              onClick={handleExportExcel}
              className="px-4 py-2.5 bg-[#064E3B] hover:bg-[#043E2F] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs cursor-pointer active:scale-95"
              title="Unduh seluruh rekap nilai dan presensi ke Microsoft Excel (.xlsx)"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-300" /> Ekspor Excel (.xlsx)
            </button>
            <button
              onClick={handleExportCsv}
              className="px-3.5 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
              title="Unduh format teks CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" /> CSV
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-md shadow-teal-900/20 cursor-pointer active:scale-95"
            >
              <Printer className="w-4 h-4" /> Cetak Laporan
            </button>
          </div>
        </div>

        {/* 4 Summary Badges */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                RATA-RATA NILAI AKHIR
              </span>
              <span className="text-[9px] font-bold text-emerald-700 bg-[#E6F4EA] px-2 py-0.5 rounded-full">
                {avgPredicateLabel}
              </span>
            </div>
            <div className="text-2xl font-black text-[#00695C] mt-2">
              {avgPredicate}{' '}
              <span className="text-base text-slate-500 font-mono font-bold">
                • {avgScoreFormatted} / 100
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                NILAI DUDI (60%) MASUK
              </span>
              <span className="text-[9px] font-bold text-emerald-700 bg-[#E6F4EA] px-2 py-0.5 rounded-full">
                {totalStudents > 0 && dudiSubmittedCount === totalStudents ? '100% FINAL' : `${dudiSubmittedCount}/${totalStudents} MASUK`}
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-2">
              {dudiSubmittedCount} / {totalStudents} <span className="text-xs text-slate-400 font-semibold">Siswa</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                RATA-RATA KEHADIRAN
              </span>
              <Clock className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-2xl font-black text-slate-900 mt-2">
              {avgAttendancePct}%{' '}
              <span className="text-xs text-slate-400 font-semibold">
                ({avgPresentDays}/{avgTotalDays || 0} Hari)
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                SERTIFIKAT DIGITAL PKL
              </span>
              <span className="text-[9px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full">
                {scoredList.length > 0 ? 'SIAP CETAK' : 'BELUM ADA'}
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-2">
              {scoredList.length} <span className="text-xs text-slate-400 font-semibold">Sertifikat</span>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between no-print">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama siswa, NIS, atau DUDI..."
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold text-slate-700 cursor-pointer"
            >
              <option value="alpha-asc">Urutkan: Nama A - Z</option>
              <option value="alpha-desc">Urutkan: Nama Z - A</option>
              <option value="score-desc">Nilai Tertinggi (Rank)</option>
              <option value="score-asc">Nilai Terendah</option>
            </select>

            <select
              value={filterMajor}
              onChange={(e) => setFilterMajor(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold text-slate-700 cursor-pointer"
            >
              <option value="">Semua Jurusan</option>
              {availableMajors.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>

            <select
              value={filterPredicate}
              onChange={(e) => setFilterPredicate(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold text-slate-700 cursor-pointer"
            >
              <option value="">Semua Predikat</option>
              <option value="A">Predikat A (Sangat Baik)</option>
              <option value="B">Predikat B (Baik)</option>
              <option value="C">Predikat C (Cukup)</option>
              <option value="NONE">Belum Dinilai</option>
            </select>

            <span className="text-xs font-bold text-slate-500 pl-2">
              Total: <b className="text-[#00695C]">{filteredData.length} Siswa</b>
            </span>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 min-w-[860px]">
              <thead className="bg-slate-50/80 text-slate-700 uppercase font-black text-[10px] tracking-wider border-b border-slate-200 whitespace-nowrap">
                <tr>
                  <th className="px-4 py-4 w-10 text-center">No</th>
                  <th className="px-5 py-4">NAMA & NIS SISWA</th>
                  <th className="px-5 py-4">PERUSAHAAN (DUDI)</th>
                  <th className="px-5 py-4">KEHADIRAN</th>
                  <th className="px-5 py-4">JURNAL</th>
                  <th className="px-5 py-4">SEKOLAH (40%)</th>
                  <th className="px-5 py-4">DUDI (60%)</th>
                  <th className="px-5 py-4">★ NILAI AKHIR PKL</th>
                  <th className="px-5 py-4 text-center no-print">AKSI &amp; DOKUMEN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-10 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-teal-600" />
                      Menghitung rekapitulasi data...
                    </td>
                  </tr>
                ) : paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-10 text-center text-slate-400">
                      Tidak ada data rekapitulasi yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((r, idx) => {
                    const avatarBg = idx % 3 === 0 ? 'bg-teal-800' : idx % 3 === 1 ? 'bg-sky-700' : 'bg-amber-700';
                    const initials = (r.studentName || 'S').slice(0, 2).toUpperCase();
                    const predicateBadge = r.predicateBadge || r.predicate || '-';

                    return (
                      <tr key={r.placementId || idx} className="hover:bg-slate-50/80 transition">
                        <td className="px-4 py-4 text-center text-slate-400 font-mono text-xs">
                          {startIndex + idx + 1}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full ${avatarBg} text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs`}>
                              {initials}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">{r.studentName}</div>
                              <div className="text-[11px] text-slate-400 font-mono">NIS: {r.nis} • {r.className}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-bold text-slate-800">{r.companyName}</div>
                          <div className="text-[10px] text-slate-400">{r.division || 'Divisi Lapangan'}</div>
                        </td>
                        <td className="px-5 py-4">
                          <b className="text-slate-800 font-black block font-mono">{r.attendanceRate || '0%'}</b>
                          <span className="text-[10px] text-slate-400">{r.attendanceDays || '0 Hari'}</span>
                        </td>
                        <td className="px-5 py-4">
                          <b className="text-slate-800 font-black block font-mono">{r.journalRate || '0%'}</b>
                          <span className="text-[10px] text-slate-400">{r.journalCount || '0 Disetujui'}</span>
                        </td>
                        <td className="px-5 py-4">
                          <b className="text-slate-800 font-mono font-bold block">{r.schoolScore || '-'}</b>
                          <span className="text-[10px] text-slate-400">{r.schoolWeight || 'Bobot: 0'}</span>
                        </td>
                        <td className="px-5 py-4">
                          <b className="text-slate-800 font-mono font-bold block">{r.dudiScore || '-'}</b>
                          <span className="text-[10px] text-slate-400">{r.dudiWeight || 'Bobot: 0'}</span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-7 h-7 rounded-full text-white flex items-center justify-center text-xs font-black shadow-xs ${
                                predicateBadge === 'A'
                                  ? 'bg-emerald-600'
                                  : predicateBadge === 'B'
                                  ? 'bg-teal-600'
                                  : predicateBadge === 'C'
                                  ? 'bg-amber-600'
                                  : 'bg-slate-400'
                              }`}
                            >
                              {predicateBadge}
                            </span>
                            <div>
                              <span className="text-xs font-black text-slate-900 font-mono block">
                                {r.finalScore || '-'}
                              </span>
                              <span className="text-[9px] font-bold text-slate-500 block uppercase">
                                {r.predicateText || (r.finalScore && r.finalScore !== '-' ? 'DINILAI' : 'BELUM DINILAI')}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-center no-print">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setSelectedEditPlacement(r)}
                              className="p-2 bg-teal-50 hover:bg-teal-100 text-[#00695C] rounded-xl border border-teal-200/80 transition cursor-pointer shadow-2xs"
                              title="Kelola & Sesuaikan Komponen Rubrik Nilai Siswa (Hak Akses Admin)"
                            >
                              <SlidersHorizontal className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDownloadPdf(r.placementId)}
                              className="p-2 bg-slate-50 hover:bg-teal-50 text-slate-600 hover:text-[#00695C] rounded-xl border border-slate-200 transition cursor-pointer shadow-2xs"
                              title="Unduh Dokumen Laporan / Sertifikat"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Bottom Pagination */}
          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Menampilkan{' '}
              <b className="text-slate-800">
                {sortedData.length > 0 ? `${startIndex + 1} - ${endIndex}` : '0'}
              </b>{' '}
              dari <b className="text-slate-800">{sortedData.length}</b> Siswa
              {sortedData.length < recapData.length && (
                <span className="text-slate-400"> (total keseluruhan: {recapData.length})</span>
              )}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeCurrentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                  title="Halaman Sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`w-8 h-8 rounded-xl font-bold text-xs transition cursor-pointer flex items-center justify-center ${
                        safeCurrentPage === page
                          ? 'bg-[#00695C] text-white shadow-xs'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={safeCurrentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                  title="Halaman Selanjutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Modal Standar Rubrik Penilaian Global */}
        <AdminGlobalRubricModal
          isOpen={showGlobalRubricModal}
          onClose={() => setShowGlobalRubricModal(false)}
          onSuccess={() => {
            loadRecap();
            showToast('success', 'Standar rubrik berhasil diperbarui dan disinkronkan ke semua siswa!', 3500);
          }}
        />

        {/* Modal Kelola & Sesuaikan Rubrik Nilai oleh Admin */}
        {selectedEditPlacement && (
          <AdminEditAssessmentModal
            isOpen={!!selectedEditPlacement}
            onClose={() => setSelectedEditPlacement(null)}
            placementId={selectedEditPlacement.placementId}
            studentName={selectedEditPlacement.studentName}
            nis={selectedEditPlacement.nis}
            className={selectedEditPlacement.className}
            companyName={selectedEditPlacement.companyName}
            onSuccess={() => {
              loadRecap();
              showToast('success', 'Nilai siswa berhasil disesuaikan dan dihitung ulang!', 3500);
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
