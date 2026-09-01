'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import { FileText, Download, Printer, Search, Loader2, Award, CheckCircle2, FileSpreadsheet } from 'lucide-react';

export default function AdminLaporanPage() {
  const [recapData, setRecapData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadRecap = async () => {
    setLoading(true);
    const res = await api.get('/reports/recap');
    if (res.success && res.data) {
      setRecapData(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadRecap();
  }, []);

  const filteredData = recapData.filter((r) => {
    const term = search.toLowerCase();
    return (
      r.studentName.toLowerCase().includes(term) ||
      r.nis.toLowerCase().includes(term) ||
      r.companyName.toLowerCase().includes(term) ||
      r.className.toLowerCase().includes(term)
    );
  });

  const handleDownloadPdf = (placementId: number) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    window.open(`${apiUrl}/reports/pdf/${placementId}${token ? `?token=${token}` : ''}`, '_blank');
  };

  const handleExportCsv = () => {
    if (filteredData.length === 0) return;

    const headers = [
      'No',
      'NIS',
      'Nama Siswa',
      'Kelas',
      'Jurusan',
      'Perusahaan DUDI',
      'Divisi',
      'Guru Pembimbing',
      'Mentor DUDI',
      'Total Kehadiran',
      'Hadir',
      'Terlambat',
      'Izin',
      'Sakit',
      'Alpa',
      'Total Jurnal',
      'Jurnal Disetujui',
      'Nilai Sekolah (40%)',
      'Nilai Industri (60%)',
      'Nilai Akhir',
      'Predikat',
    ];

    const rows = filteredData.map((r, idx) => [
      idx + 1,
      `="${r.nis}"`,
      `"${r.studentName}"`,
      `"${r.className}"`,
      `"${r.major}"`,
      `"${r.companyName}"`,
      `"${r.division || 'Umum'}"`,
      `"${r.teacherName}"`,
      `"${r.supervisorName}"`,
      r.attendance.total,
      r.attendance.hadir,
      r.attendance.terlambat,
      r.attendance.izin,
      r.attendance.sakit,
      r.attendance.alpa,
      r.journals.total,
      r.journals.approved,
      r.scores.teacherScore,
      r.scores.companyScore,
      r.scores.finalScore,
      `"${r.scores.predicate}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Rekap_Nilai_PKL_SMK_RPL_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Rekapitulasi & Laporan Nilai PKL</h1>
            <p className="text-xs text-slate-500 mt-1">
              Daftar rekapitulasi kehadiran, persentase jurnal terverifikasi, nilai gabungan sekolah-industri, dan ekspor laporan resmi.
            </p>
          </div>
          <div className="flex items-center gap-2 no-print">
            <button
              onClick={handleExportCsv}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" /> Ekspor Excel / CSV
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Cetak Tabel
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between no-print">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama siswa, NIS, atau DUDI..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition"
            />
          </div>
          <span className="text-xs font-bold text-slate-500">
            Total Data: <b className="text-indigo-600">{filteredData.length}</b> Siswa
          </span>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[11px] border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Nama & NIS Siswa</th>
                  <th className="px-5 py-3.5">Perusahaan (DUDI)</th>
                  <th className="px-5 py-3.5">Rekap Kehadiran</th>
                  <th className="px-5 py-3.5">Jurnal Harian</th>
                  <th className="px-5 py-3.5">Nilai Sekolah (40%)</th>
                  <th className="px-5 py-3.5">Nilai DUDI (60%)</th>
                  <th className="px-5 py-3.5">Nilai Akhir</th>
                  <th className="px-5 py-3.5 text-right no-print">Dokumen Resmi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-8 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-500" />
                      Menghitung rekapitulasi data...
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-8 text-center text-slate-400">
                      Tidak ada data rekapitulasi.
                    </td>
                  </tr>
                ) : (
                  filteredData.map((r) => (
                    <tr key={r.placementId} className="hover:bg-slate-50/80 transition">
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-800">{r.studentName}</div>
                        <div className="text-[11px] text-slate-400">{r.className} • NIS: {r.nis}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-700">{r.companyName}</div>
                        <div className="text-[10px] text-slate-500">{r.division || 'Umum'}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-[11px]">
                          <b className="text-emerald-600">{r.attendance.hadir}</b> Hadir • <b className="text-amber-600">{r.attendance.terlambat}</b> Late
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {r.attendance.izin + r.attendance.sakit} Izin/Sakit • {r.attendance.alpa} Alpa
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold text-[10px]">
                          {r.journals.approved} / {r.journals.total} Disetujui
                        </span>
                      </td>
                      <td className="px-5 py-4 font-mono font-bold text-slate-700">
                        {r.scores.teacherScore > 0 ? r.scores.teacherScore : '-'}
                      </td>
                      <td className="px-5 py-4 font-mono font-bold text-slate-700">
                        {r.scores.companyScore > 0 ? r.scores.companyScore : '-'}
                      </td>
                      <td className="px-5 py-4">
                        {r.scores.finalScore > 0 ? (
                          <div>
                            <span className="font-mono font-black text-indigo-600 text-sm">
                              {r.scores.finalScore}
                            </span>
                            <span className={`ml-1.5 px-2 py-0.5 rounded text-[10px] font-bold ${
                              r.scores.predicate.startsWith('A') ? 'bg-emerald-100 text-emerald-800' :
                              r.scores.predicate.startsWith('B') ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {r.scores.predicate}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">Belum Lengkap</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right no-print space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => handleDownloadPdf(r.placementId)}
                          className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition inline-flex items-center gap-1 cursor-pointer"
                          title="Download PDF"
                        >
                          <Download className="w-3.5 h-3.5" /> PDF
                        </button>
                        <a
                          href={`/laporan/cetak/${r.placementId}`}
                          target="_blank"
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition inline-flex items-center gap-1"
                          title="Cetak Lembar Nilai"
                        >
                          <Printer className="w-3.5 h-3.5" /> Lembar Nilai
                        </a>
                        <a
                          href={`/laporan/sertifikat/${r.placementId}`}
                          target="_blank"
                          className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg text-xs font-bold transition inline-flex items-center gap-1 border border-amber-200"
                          title="Piagam Sertifikat PKL"
                        >
                          <Award className="w-3.5 h-3.5 text-amber-600" /> Sertifikat
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
