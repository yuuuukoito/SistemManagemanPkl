'use client';

import React, { useState, useEffect, use } from 'react';
import { api } from '@/lib/api';
import { Printer, ArrowLeft, Loader2, Award, Sparkles, CheckCircle2 } from 'lucide-react';

export default function SertifikatPklPage({ params }: { params: Promise<{ placementId: string }> }) {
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
      console.error('Failed to fetch assessment:', err);
    }).finally(() => {
      setLoading(false);
    });
  }, [placementId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white text-slate-800 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
        <p className="text-xs font-bold">Menerbitkan Piagam Sertifikat PKL...</p>
      </div>
    );
  }

  if (!data || !data.placement) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center text-slate-500">
        Data penempatan siswa tidak ditemukan.
      </div>
    );
  }

  const placement = data.placement;
  const combinedScore = data.combinedScore || 0;
  const finalPredicate = data.finalPredicate || 'A (Sangat Baik)';

  return (
    <div className="min-h-screen bg-slate-200 p-4 sm:p-8 flex flex-col items-center print:bg-white print:p-0">
      {/* Top Floating Control Bar */}
      <div className="w-full max-w-5xl mb-4 flex items-center justify-between no-print bg-white p-3.5 rounded-2xl border border-slate-300 shadow-sm">
        <button
          onClick={() => window.history.back()}
          className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-indigo-600 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        <button
          onClick={() => window.print()}
          className="px-5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-md shadow-amber-600/30 cursor-pointer"
        >
          <Printer className="w-4 h-4" /> Cetak Piagam Sertifikat
        </button>
      </div>

      {/* Certificate Sheet (Landscape Aspect Ratio) */}
      <div className="print-paper w-full max-w-5xl bg-[#fffdfa] border-[12px] border-double border-amber-700/80 rounded-2xl shadow-2xl p-8 sm:p-14 relative overflow-hidden print:shadow-none print:border-8 text-slate-900 leading-relaxed font-serif">
        {/* Background watermark seal */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
          <Award className="w-[500px] h-[500px] text-amber-900" />
        </div>

        {/* Certificate Header */}
        <div className="text-center space-y-1 relative z-10">
          <div className="flex items-center justify-center gap-2 text-amber-700 font-sans text-xs font-bold uppercase tracking-widest mb-1">
            <Sparkles className="w-4 h-4" /> SMK REKAYASA PERANGKAT LUNAK <Sparkles className="w-4 h-4" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-widest text-slate-900 font-serif">
            SERTIFIKAT KELULUSAN
          </h1>
          <p className="text-xs font-sans uppercase tracking-widest text-amber-800 font-bold">
            PRAKTIK KERJA LAPANGAN (PKL) INDUSTRI
          </p>
          <div className="w-24 h-0.5 bg-amber-600 mx-auto mt-2"></div>
        </div>

        {/* Certificate Body */}
        <div className="text-center my-8 space-y-4 relative z-10 font-sans">
          <p className="text-xs text-slate-600 italic font-serif">Diberikan dan disahkan kepada:</p>

          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight underline decoration-amber-500 decoration-2 underline-offset-8">
            {placement.student.user.name}
          </h2>
          <p className="text-xs font-semibold text-slate-600 font-mono">
            NIS: {placement.student.nis} • NISN: {placement.student.nisn} • Kelas: {placement.student.className}
          </p>

          <p className="max-w-2xl mx-auto text-xs text-slate-700 leading-relaxed pt-2">
            Telah menyelesaikan dan dinyatakan <b className="text-slate-900">LULUS</b> dalam program Praktik Kerja Lapangan (PKL) di institusi mitra industri:
          </p>

          <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-3.5 max-w-xl mx-auto">
            <h3 className="font-bold text-sm text-amber-950 font-serif">{placement.company.name}</h3>
            <p className="text-[11px] text-amber-800 font-sans mt-0.5">
              Divisi: <b>{placement.division || 'Software Engineering'}</b> • Periode:{' '}
              {placement.period?.academicYear || '2026/2027'}
            </p>
          </div>

          <div className="flex items-center justify-center gap-6 pt-2">
            <div className="text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Nilai Akhir PKL</span>
              <span className="text-2xl font-black text-slate-900 font-mono">{combinedScore}</span>
            </div>
            <div className="w-px h-8 bg-slate-300"></div>
            <div className="text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Kualifikasi Predikat</span>
              <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full uppercase">
                {finalPredicate}
              </span>
            </div>
          </div>
        </div>

        {/* Certificate Signatures */}
        <div className="grid grid-cols-2 gap-8 pt-8 border-t border-amber-200/60 font-sans text-xs relative z-10">
          <div className="text-center space-y-16">
            <div>
              <p className="text-[11px] text-slate-500">Mengetahui,</p>
              <p className="font-bold text-slate-800">Kepala Sekolah / Koordinator PKL</p>
            </div>
            <div>
              <p className="font-bold underline text-slate-900">Drs. H. Mulyono, M.Pd.</p>
              <p className="text-[10px] text-slate-500 font-mono">NIP. 197508202005011003</p>
            </div>
          </div>

          <div className="text-center space-y-16">
            <div>
              <p className="text-[11px] text-slate-500">Divalidasi Oleh,</p>
              <p className="font-bold text-slate-800">Pimpinan / Mentor Industri DUDI</p>
            </div>
            <div>
              <p className="font-bold underline text-slate-900">{placement.companySupervisor?.user?.name || placement.company.picName}</p>
              <p className="text-[10px] text-slate-500">{placement.company.name}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
