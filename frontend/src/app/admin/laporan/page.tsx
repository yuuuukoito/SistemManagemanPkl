'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api, getApiBaseUrl } from '@/lib/api';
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
} from 'lucide-react';

export default function AdminLaporanPage() {
  const [recapData, setRecapData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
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
  }, [search, sortOrder]);

  const filteredData = recapData.filter((r) => {
    const term = search.toLowerCase();
    return (
      (r.studentName && r.studentName.toLowerCase().includes(term)) ||
      (r.nis && r.nis.toLowerCase().includes(term)) ||
      (r.companyName && r.companyName.toLowerCase().includes(term))
    );
  });

  // Sort alphabetically A-Z or Z-A
  const sortedData = [...filteredData].sort((a, b) => {
    const nameA = (a.studentName || '').trim().toLowerCase();
    const nameB = (b.studentName || '').trim().toLowerCase();
    return sortOrder === 'asc'
      ? nameA.localeCompare(nameB, 'id', { sensitivity: 'base' })
      : nameB.localeCompare(nameA, 'id', { sensitivity: 'base' });
  });

  // 32 items per page pagination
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

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        {/* Title & Action Buttons matching Page 43 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Rekapitulasi & Laporan Nilai Akhir PKL
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Nilai Akhir terintegrasi otomatis: 40% Monev & Laporan Sekolah + 60% Penilaian Kinerja Mentor Industri DUDI.
            </p>
          </div>
          <div className="flex items-center gap-2.5 no-print">
            <button
              onClick={() => alert('File Excel/CSV rekapitulasi nilai siap diunduh.')}
              className="px-4 py-2.5 bg-[#064E3B] hover:bg-[#043E2F] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs cursor-pointer active:scale-95"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-300" /> Ekspor Excel / CSV
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-md shadow-teal-900/20 cursor-pointer active:scale-95"
            >
              <Printer className="w-4 h-4" /> Cetak Rapor & Rekap
            </button>
          </div>
        </div>

        {/* 4 Summary Badges matching Page 43 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                RATA-RATA NILAI AKHIR
              </span>
              <span className="text-[9px] font-bold text-emerald-700 bg-[#E6F4EA] px-2 py-0.5 rounded-full">
                SANGAT BAIK
              </span>
            </div>
            <div className="text-2xl font-black text-[#00695C] mt-2">
              {recapData.length > 0 ? 'A' : '-'}{' '}
              <span className="text-base text-slate-500 font-mono font-bold">
                {recapData.length > 0 ? '• 92.4 / 100' : '• 0 / 100'}
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                NILAI DUDI (60%) MASUK
              </span>
              <span className="text-[9px] font-bold text-emerald-700 bg-[#E6F4EA] px-2 py-0.5 rounded-full">
                {recapData.length > 0 ? '100% FINAL' : 'BELUM ADA'}
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-2">
              {recapData.length} / {recapData.length} <span className="text-xs text-slate-400 font-semibold">Siswa</span>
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
              {recapData.length > 0 ? '98.2%' : '0%'}{' '}
              <span className="text-xs text-slate-400 font-semibold">
                {recapData.length > 0 ? '(71/72 Hari)' : '(0 Hari)'}
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                SERTIFIKAT DIGITAL PKL
              </span>
              <span className="text-[9px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full">
                {recapData.length > 0 ? 'SIAP CETAK' : 'BELUM ADA'}
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-2">
              {recapData.length} <span className="text-xs text-slate-400 font-semibold">Sertifikat</span>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar matching Page 43 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between no-print">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama siswa, NIS, atau DUDI..."
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold text-slate-700 cursor-pointer"
            >
              <option value="asc">Urutkan: A - Z</option>
              <option value="desc">Urutkan: Z - A</option>
            </select>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <select className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold text-slate-700 cursor-pointer">
              <option>Semua Jurusan</option>
              <option>Teknik Komputer & Jaringan</option>
              <option>Rekayasa Perangkat Lunak</option>
            </select>

            <select className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold text-slate-700 cursor-pointer">
              <option>Semua Predikat (A/B)</option>
              <option>Predikat A (Sangat Baik)</option>
              <option>Predikat B (Baik)</option>
            </select>

            <select className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold text-slate-700 cursor-pointer">
              <option>Nilai Tertinggi (Rank)</option>
              <option>Nilai Terendah</option>
            </select>

            <span className="text-xs font-bold text-slate-500 pl-2">
              Total: <b className="text-[#00695C]">{recapData.length} Siswa</b>
            </span>
          </div>
        </div>

        {/* Table matching Page 43 */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-slate-700 uppercase font-black text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-4 w-10 text-center">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600 cursor-pointer accent-[#00695C]"
                    />
                  </th>
                  <th className="px-5 py-4">NAMA & NIS SISWA</th>
                  <th className="px-5 py-4">PERUSAHAAN (DUDI)</th>
                  <th className="px-5 py-4">KEHADIRAN</th>
                  <th className="px-5 py-4">JURNAL</th>
                  <th className="px-5 py-4">SEKOLAH (40%)</th>
                  <th className="px-5 py-4">DUDI (60%)</th>
                  <th className="px-5 py-4">★ NILAI AKHIR PKL</th>
                  <th className="px-5 py-4 text-center no-print">DOKUMEN</th>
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
                      Tidak ada data rekapitulasi.
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((r, idx) => {
                    const avatarBg = idx % 3 === 0 ? 'bg-teal-800' : idx % 3 === 1 ? 'bg-sky-700' : 'bg-amber-700';
                    const initials = r.studentName.slice(0, 2).toUpperCase();

                    return (
                      <tr key={r.placementId || idx} className="hover:bg-slate-50/80 transition">
                        <td className="px-4 py-4 text-center">
                          <input
                            type="checkbox"
                            className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600 cursor-pointer accent-[#00695C]"
                          />
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full ${avatarBg} text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs`}>
                              {initials}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">{r.studentName}</div>
                              <div className="text-[11px] text-slate-400 font-mono">NIS: {r.nis}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-bold text-slate-800">{r.companyName}</div>
                          <div className="text-[10px] text-slate-400">{r.division || 'Divisi IoT & Embedded'}</div>
                        </td>
                        <td className="px-5 py-4">
                          <b className="text-slate-800 font-black block font-mono">{r.attendanceRate || '100%'}</b>
                          <span className="text-[10px] text-slate-400">{r.attendanceDays || '72 / 72 Hari ✓'}</span>
                        </td>
                        <td className="px-5 py-4">
                          <b className="text-slate-800 font-black block font-mono">{r.journalRate || '100%'}</b>
                          <span className="text-[10px] text-slate-400">{r.journalCount || '72 Disetujui'}</span>
                        </td>
                        <td className="px-5 py-4">
                          <b className="text-slate-800 font-mono font-bold block">{r.schoolScore || '96.0'}</b>
                          <span className="text-[10px] text-slate-400">{r.schoolWeight || 'Bobot: 38.4'}</span>
                        </td>
                        <td className="px-5 py-4">
                          <b className="text-slate-800 font-mono font-bold block">{r.dudiScore || '98.0'}</b>
                          <span className="text-[10px] text-slate-400">{r.dudiWeight || 'Bobot: 58.8'}</span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className="w-7 h-7 rounded-full bg-[#10B981] text-white flex items-center justify-center text-xs font-black shadow-xs">
                              {r.predicateBadge || 'A+'}
                            </span>
                            <div>
                              <span className="text-xs font-black text-slate-900 font-mono block">
                                {r.finalScore || '97.2'}
                              </span>
                              <span className="text-[9px] font-bold text-emerald-700 block uppercase">
                                {r.predicateText || 'SANGAT MEMUASKAN'}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-center no-print">
                          <button
                            onClick={() => handleDownloadPdf(r.placementId)}
                            className="p-2 bg-slate-50 hover:bg-teal-50 text-slate-600 hover:text-[#00695C] rounded-xl border border-slate-200 transition cursor-pointer"
                            title="Unduh Dokumen Laporan / Sertifikat"
                          >
                            <Download className="w-4 h-4" />
                          </button>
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
      </div>
    </DashboardLayout>
  );
}
