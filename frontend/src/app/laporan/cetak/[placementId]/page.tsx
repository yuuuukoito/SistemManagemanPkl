'use client';

import React, { useState, useEffect, use } from 'react';
import { api, getApiBaseUrl } from '@/lib/api';
import { Printer, ArrowLeft, Loader2, Download } from 'lucide-react';

export default function CetakLaporanPage({ params }: { params: Promise<{ placementId: string }> }) {
  const resolvedParams = use(params);
  const placementId = resolvedParams.placementId;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/assessments/placement/${placementId}`).then((res) => {
      if (res?.success && res.data) {
        setData(res.data);
      }
    }).catch((err) => {
      console.error('Failed to fetch assessment report:', err);
    }).finally(() => {
      setLoading(false);
    });
  }, [placementId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white text-slate-800 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <p className="text-xs font-bold">Memuat lembar laporan resmi PKL...</p>
      </div>
    );
  }

  if (!data || !data.placement) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center text-slate-500">
        Data penempatan tidak ditemukan.
      </div>
    );
  }

  const placement = data.placement;
  const teacherAssessment = data.assessments?.find((a: any) => a.evaluatorType === 'TEACHER');
  const companyAssessment = data.assessments?.find((a: any) => a.evaluatorType === 'COMPANY');
  const combinedScore = data.combinedScore || 0;
  const finalPredicate = data.finalPredicate || '-';

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8 flex flex-col items-center print:bg-white print:p-0">
      {/* Top Floating Control Bar */}
      <div className="w-full max-w-4xl mb-4 flex items-center justify-between no-print bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm">
        <button
          onClick={() => window.history.back()}
          className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-indigo-600 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        <div className="flex gap-2">
          <button
            onClick={() => {
              const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
              const apiUrl = getApiBaseUrl();
              window.open(`${apiUrl}/reports/pdf/${placementId}${token ? `?token=${token}` : ''}`, '_blank');
            }}
            className="px-4 py-2 bg-teal-50 hover:bg-teal-100 text-[#00695C] font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Unduh Dokumen PDF
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-[#00695C] hover:bg-[#004D40] text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Cetak Lembar Nilai
          </button>
        </div>
      </div>

      {/* Official A4 Printable Sheet */}
      <div className="print-paper w-full max-w-4xl bg-white p-8 sm:p-12 rounded-2xl shadow-lg border border-slate-200 print:shadow-none print:border-none print:p-0 text-slate-900 leading-relaxed font-serif">
        {/* Kop Surat Resmi Sekolah */}
        <div className="border-b-2 border-slate-900 pb-4 text-center">
          <h2 className="text-xs font-bold uppercase tracking-wider font-sans text-slate-600">
            Pemerintah Daerah Provinsi Jawa Barat • Dinas Pendidikan
          </h2>
          <h1 className="text-xl sm:text-2xl font-black font-sans uppercase tracking-tight text-slate-900 mt-0.5">
            SMK REKAYASA PERANGKAT LUNAK (RPL)
          </h1>
          <p className="text-[11px] font-sans text-slate-600 mt-1">
            Jl. Pendidikan Vokasi Unggulan No. 100, Jawa Barat • Telp: (022) 7654321 • Email: info@smkrpl.sch.id
          </p>
        </div>

        {/* Title */}
        <div className="text-center my-6">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-wider underline font-sans text-slate-900">
            LEMBAR PENILAIAN PRAKTIK KERJA LAPANGAN (PKL)
          </h2>
          <p className="text-xs font-sans text-slate-600 mt-0.5">
            Tahun Pelajaran: <b>{placement.period?.academicYear || '2026/2027'}</b> (
            {placement.period?.name || 'Semester PKL'})
          </p>
        </div>

        {/* Identitas Siswa & Perusahaan */}
        <div className="mb-6 font-sans text-xs space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="grid grid-cols-2 gap-y-1.5">
            <div>
              <span className="text-slate-500 w-32 inline-block">Nama Siswa</span>: <b className="text-slate-900">{placement.student.user.name}</b>
            </div>
            <div>
              <span className="text-slate-500 w-32 inline-block">NIS / NISN</span>: <b className="font-mono">{placement.student.nis} / {placement.student.nisn}</b>
            </div>
            <div>
              <span className="text-slate-500 w-32 inline-block">Kelas / Jurusan</span>: <b>{placement.student.className} / {placement.student.major}</b>
            </div>
            <div>
              <span className="text-slate-500 w-32 inline-block">Tempat PKL (DUDI)</span>: <b className="text-indigo-800">{placement.company.name}</b>
            </div>
            <div>
              <span className="text-slate-500 w-32 inline-block">Divisi / Posisi</span>: <b>{placement.division || 'Software Development'}</b>
            </div>
            <div>
              <span className="text-slate-500 w-32 inline-block">Guru Pembimbing</span>: <b>{placement.teacher?.user.name || '-'}</b>
            </div>
          </div>
        </div>

        {/* Rubrik Penilaian Table */}
        <div className="mb-6 font-sans">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
            A. Rincian Evaluasi Nilai Internal (Sekolah) &amp; Eksternal (Industri)
          </h3>

          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-800 font-bold">
                <th className="border border-slate-300 px-3 py-2 text-center w-10">No</th>
                <th className="border border-slate-300 px-3 py-2 text-left">Komponen / Aspek yang Dinilai</th>
                <th className="border border-slate-300 px-3 py-2 text-center w-24">Bobot</th>
                <th className="border border-slate-300 px-3 py-2 text-center w-24">Nilai (0-100)</th>
                <th className="border border-slate-300 px-3 py-2 text-left">Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {/* Aspek Sekolah */}
              <tr className="bg-slate-50 font-bold text-slate-700">
                <td colSpan={5} className="border border-slate-300 px-3 py-1.5">
                  1. Penilaian Internal (Guru Pembimbing Sekolah - Bobot 40%) — Total Skor: {teacherAssessment?.finalScore || 0}
                </td>
              </tr>
              {teacherAssessment?.details?.map((d: any, i: number) => (
                <tr key={`t-${i}`}>
                  <td className="border border-slate-300 px-3 py-1.5 text-center">{i + 1}</td>
                  <td className="border border-slate-300 px-3 py-1.5">{d.aspectName}</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-center">{(d.weight * 100).toFixed(0)}%</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-center font-mono font-bold">{d.score}</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-[11px] text-slate-500">{d.notes || '-'}</td>
                </tr>
              ))}

              {/* Aspek Industri */}
              <tr className="bg-slate-50 font-bold text-slate-700">
                <td colSpan={5} className="border border-slate-300 px-3 py-1.5">
                  2. Penilaian Eksternal (Pembimbing Industri DUDI - Bobot 60%) — Total Skor: {companyAssessment?.finalScore || 0}
                </td>
              </tr>
              {companyAssessment?.details?.map((d: any, i: number) => (
                <tr key={`c-${i}`}>
                  <td className="border border-slate-300 px-3 py-1.5 text-center">{i + 1}</td>
                  <td className="border border-slate-300 px-3 py-1.5">{d.aspectName}</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-center">{(d.weight * 100).toFixed(0)}%</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-center font-mono font-bold">{d.score}</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-[11px] text-slate-500">{d.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Nilai Akhir & Predikat Banner */}
        <div className="font-sans mb-8 bg-teal-50 border-2 border-teal-200 p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-teal-900 uppercase tracking-wider block">
              Nilai Akhir Gabungan PKL (40% Internal + 60% Eksternal):
            </span>
            <span className="text-xs text-teal-700">
              Kriteria Predikat: A (90-100) Sangat Baik | B (80-89) Baik | C (70-79) Cukup
            </span>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black text-[#004D40] font-mono">
              {combinedScore}
            </div>
            <div className="text-xs font-extrabold text-teal-800 uppercase">
              Predikat: {finalPredicate}
            </div>
          </div>
        </div>

        {/* Catatan Feedback */}
        <div className="font-sans text-xs space-y-2 mb-8 border border-slate-200 p-4 rounded-xl">
          <p><b>Catatan Pembimbing Sekolah:</b> {teacherAssessment?.feedback || 'Siswa melaksanakan PKL dengan baik.'}</p>
          <p><b>Catatan Mentor Industri (DUDI):</b> {companyAssessment?.feedback || 'Kompetensi teknis dan adaptasi kerja memuaskan.'}</p>
        </div>

        {/* Tanda Tangan */}
        <div className="font-sans text-xs grid grid-cols-2 gap-8 pt-4">
          <div className="text-center space-y-16">
            <div>
              <p>Mengetahui,</p>
              <p className="font-bold">Guru Pembimbing Sekolah</p>
            </div>
            <div>
              <p className="font-bold underline text-slate-900">{placement.teacher?.user.name || 'Guru Pembimbing'}</p>
              <p className="text-[11px] text-slate-500">NIP: {placement.teacher?.nip || '-'}</p>
            </div>
          </div>

          <div className="text-center space-y-16">
            <div>
              <p>Disahkan Oleh,</p>
              <p className="font-bold">Pembimbing Industri (DUDI)</p>
            </div>
            <div>
              <p className="font-bold underline text-slate-900">{placement.companySupervisor?.user.name || 'Mentor Industri'}</p>
              <p className="text-[11px] text-slate-500">{placement.company.name}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
