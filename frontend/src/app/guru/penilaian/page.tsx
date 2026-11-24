'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  Award,
  CheckCircle2,
  Edit,
  Save,
  Loader2,
  User,
  Building2,
  Star,
  ShieldCheck,
  GraduationCap,
  FileText,
  Printer,
  ChevronRight,
  Sparkles,
  AlertCircle,
} from 'lucide-react';

export default function GuruPenilaianPage() {
  const [placements, setPlacements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlacement, setSelectedPlacement] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  // Active Tab state: internal (Sekolah) | external (DUDI) | rekap (Nilai Akhir)
  const [activeTab, setActiveTab] = useState<'internal' | 'external' | 'rekap'>('internal');
  const [companyAssessment, setCompanyAssessment] = useState<any>(null);
  const [combinedScoreData, setCombinedScoreData] = useState<{ score: number; predicate: string } | null>(null);

  // Rubrik Penilaian Internal Sekolah (40% Bobot)
  const defaultAspects = [
    { aspectName: 'Kedisiplinan & Presensi Kehadiran', score: '', weight: 0.25, notes: 'Kehadiran dan kepatuhan jam kerja DUDI' },
    { aspectName: 'Kelengkapan & Ketepatan Jurnal Harian', score: '', weight: 0.25, notes: 'Ketertiban mengisi logbook harian' },
    { aspectName: 'Sikap, Etika & Komunikasi', score: '', weight: 0.25, notes: 'Santun, beretika, dan komunikatif di industri' },
    { aspectName: 'Penyusunan Naskah Laporan Akhir PKL', score: '', weight: 0.25, notes: 'Struktur dan kelengkapan dokumentasi' },
  ];

  const [aspects, setAspects] = useState<any[]>(defaultAspects);
  const [feedback, setFeedback] = useState('');
  const [isAssessed, setIsAssessed] = useState(false);

  const loadData = async () => {
    setLoading(true);
    const res = await api.get('/placements');
    if (res.success && res.data) {
      setPlacements(res.data);
      if (res.data.length > 0) {
        handleSelectPlacement(res.data[0]);
      }
    }
    setLoading(false);
  };

  const handleSelectPlacement = async (p: any) => {
    setSelectedPlacement(p);
    setMessage('');

    // Fetch existing assessment if exists
    const res = await api.get(`/assessments/placement/${p.id}`);
    if (res.success && res.data) {
      const teacherAss = res.data.assessments?.find((a: any) => a.evaluatorType === 'TEACHER');
      const compAss = res.data.assessments?.find((a: any) => a.evaluatorType === 'COMPANY');
      setCompanyAssessment(compAss || null);
      if (res.data.combinedScore !== undefined) {
        setCombinedScoreData({
          score: res.data.combinedScore,
          predicate: res.data.finalPredicate || '-',
        });
      }

      if (teacherAss && teacherAss.details?.length > 0) {
        setAspects(teacherAss.details);
        setFeedback(teacherAss.feedback || '');
        setIsAssessed(true);
      } else {
        setAspects(defaultAspects.map((a) => ({ ...a, score: '' })));
        setFeedback('');
        setIsAssessed(false);
      }
    } else {
      setCompanyAssessment(null);
      setCombinedScoreData(null);
      setAspects(defaultAspects.map((a) => ({ ...a, score: '' })));
      setFeedback('');
      setIsAssessed(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleScoreChange = (index: number, val: any) => {
    const updated = [...aspects];
    updated[index].score = val === '' ? '' : Math.min(100, Math.max(0, Number(val)));
    setAspects(updated);
  };

  // Check if all aspects are filled
  const hasAllScores = aspects.every((a) => a.score !== '' && a.score !== null && !isNaN(Number(a.score)));

  // Calculate live score
  let totalScoreTimesWeight = 0;
  let totalWeight = 0;
  for (const a of aspects) {
    if (a.score !== '' && a.score !== null && !isNaN(Number(a.score))) {
      totalScoreTimesWeight += Number(a.score) * (Number(a.weight) || 1);
      totalWeight += Number(a.weight) || 1;
    }
  }
  const calculatedFinalScore = hasAllScores && totalWeight > 0 ? Number((totalScoreTimesWeight / totalWeight).toFixed(2)) : 0;

  const getPredikat = (score: number, valid: boolean) => {
    if (!valid) return { label: 'Belum Dinilai', color: 'text-slate-600 bg-slate-100 border-slate-300' };
    if (score >= 90) return { label: 'Sangat Baik (A)', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (score >= 80) return { label: 'Baik (B+)', color: 'text-teal-700 bg-teal-50 border-teal-200' };
    if (score >= 70) return { label: 'Cukup (B)', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    return { label: 'Kurang (C)', color: 'text-rose-700 bg-rose-50 border-rose-200' };
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlacement) return;

    if (!hasAllScores) {
      setMessage('Harap lengkapi semua nilai aspek evaluasi (0 - 100) sebelum menyimpan.');
      return;
    }

    setSubmitting(true);
    setMessage('');

    const res = await api.post('/assessments', {
      placementId: selectedPlacement.id,
      evaluatorType: 'TEACHER',
      feedback,
      details: aspects.map((a) => ({ ...a, score: Number(a.score) })),
    });

    if (res.success) {
      setIsAssessed(true);
      setMessage('Penilaian aspek sekolah berhasil disimpan!');
    } else {
      setMessage(res.message || 'Gagal menyimpan penilaian.');
    }
    setSubmitting(false);
  };

  return (
    <DashboardLayout allowedRoles={['TEACHER', 'ADMIN_PKL', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Penilaian Siswa PKL (Internal &amp; Eksternal)
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1.5 rounded-xl bg-teal-50 border border-teal-200/80 text-[#00695C] text-xs font-bold flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5" /> Internal (Sekolah): 40% • Eksternal (DUDI): 60%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Siswa Selector */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-slate-900 text-sm">Daftar Siswa Bimbingan</h3>
              <span className="text-[11px] font-bold text-slate-400">{placements.length} Siswa</span>
            </div>

            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {loading ? (
                <div className="py-8 text-center text-slate-400">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-[#00695C]" />
                  Memuat data siswa...
                </div>
              ) : (
                placements.map((p) => {
                  const isSelected = selectedPlacement?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSelectPlacement(p)}
                      className={`w-full p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-teal-50/80 border-[#00695C] text-[#042F2C] shadow-xs'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-8 h-8 rounded-full font-black text-xs flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#00695C] text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {(p.student?.user?.name || 'S')[0]}
                        </div>
                        <div>
                          <div className="font-black text-xs text-slate-900">{p.student?.user?.name}</div>
                          <div className="text-[10px] text-slate-500 font-medium">{p.company?.name}</div>
                        </div>
                      </div>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#00695C] shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Grading & Review Panel */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            {selectedPlacement ? (
              <>
                {/* Student Info & Top Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-black text-slate-900 text-base">{selectedPlacement.student?.user?.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {selectedPlacement.student?.className} • NIS: {selectedPlacement.student?.nis} •{' '}
                      {selectedPlacement.company?.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black border ${getPredikat(calculatedFinalScore, hasAllScores).color}`}
                    >
                      Status: {getPredikat(calculatedFinalScore, hasAllScores).label}
                    </span>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        SKOR INTERNAL
                      </span>
                      <div className="text-2xl font-black text-[#00695C] font-mono leading-none">
                        {hasAllScores ? calculatedFinalScore : '-'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tab Switcher: Internal vs Eksternal vs Rekap */}
                <div className="flex border-b border-slate-200 gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('internal')}
                    className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 cursor-pointer ${
                      activeTab === 'internal'
                        ? 'border-[#00695C] text-[#00695C]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    1. Penilaian Internal (Sekolah)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('external')}
                    className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 cursor-pointer flex items-center gap-1.5 ${
                      activeTab === 'external'
                        ? 'border-[#00695C] text-[#00695C]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    2. Tinjauan Eksternal (DUDI)
                    {companyAssessment && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('rekap')}
                    className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 cursor-pointer ${
                      activeTab === 'rekap'
                        ? 'border-[#00695C] text-[#00695C]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    3. Rekap Nilai Akhir
                  </button>
                </div>

                {message && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    {message}
                  </div>
                )}

                {/* Tab 1: Form Penilaian Internal (Sekolah) */}
                {activeTab === 'internal' && (
                  <form onSubmit={handleSave} className="space-y-5">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                          Rubrik Penilaian Internal (Bobot 40%)
                        </h4>
                        <span className="text-[11px] text-slate-500 font-medium">Diisi oleh Guru Pembimbing</span>
                      </div>

                      {aspects.map((asp, idx) => (
                        <div key={idx} className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="font-bold text-xs text-slate-900 block">{asp.aspectName}</span>
                              <span className="text-[10px] text-slate-500">{asp.notes}</span>
                            </div>
                            <span className="text-[10px] text-teal-800 font-bold bg-teal-50 px-2 py-0.5 rounded-lg border border-teal-200/60">
                              Bobot: {(Number(asp.weight) * 100).toFixed(0)}%
                            </span>
                          </div>

                          <div className="flex items-center gap-4">
                            <input
                              type="range"
                              min="0"
                              max="100"
                              step="1"
                              value={asp.score === '' ? 0 : asp.score}
                              onChange={(e) => handleScoreChange(idx, e.target.value)}
                              className="flex-1 accent-[#00695C] cursor-pointer"
                            />
                            <div className="w-20">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                placeholder="0-100"
                                value={asp.score}
                                onChange={(e) => handleScoreChange(idx, e.target.value)}
                                className="w-full px-2 py-1.5 text-xs font-mono font-bold text-center bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Catatan Evaluasi / Feedback Guru Pembimbing
                      </label>
                      <textarea
                        rows={3}
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Berikan masukan menyeluruh atas etika, kedisiplinan dan naskah laporan PKL siswa..."
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                      />
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-6 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-md shadow-teal-900/20 cursor-pointer active:scale-95"
                      >
                        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Simpan Penilaian Internal
                      </button>
                    </div>
                  </form>
                )}

                {/* Tab 2: Tinjauan Penilaian Eksternal (DUDI) */}
                {activeTab === 'external' && (
                  <div className="space-y-4">
                    {companyAssessment ? (
                      <div className="space-y-4">
                        <div className="p-4 bg-teal-50/60 rounded-2xl border border-teal-200/80 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#00695C] block">
                              STATUS PENILAIAN EKSTERNAL
                            </span>
                            <h4 className="text-sm font-black text-slate-900 mt-0.5">
                              Telah Dinilai oleh Pembimbing Industri DUDI
                            </h4>
                            <p className="text-xs text-slate-600 mt-0.5">
                              Mitra: <b>{selectedPlacement.company?.name}</b> • Predikat:{' '}
                              <b>{companyAssessment.predicate || '-'}</b>
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] font-bold text-slate-400 block uppercase">SKOR DUDI</span>
                            <span className="text-3xl font-black text-[#00695C] font-mono">
                              {companyAssessment.finalScore}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                            Rincian Aspek yang Dinilai DUDI:
                          </h4>
                          <div className="space-y-2">
                            {companyAssessment.details?.map((d: any, i: number) => (
                              <div
                                key={i}
                                className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 flex items-center justify-between text-xs"
                              >
                                <div>
                                  <span className="font-bold text-slate-900 block">{d.aspectName}</span>
                                  <span className="text-[11px] text-slate-500">{d.notes || '-'}</span>
                                </div>
                                <div className="text-right">
                                  <span className="font-mono font-black text-slate-900 text-sm">{d.score}</span>
                                  <span className="text-[10px] text-slate-400 block">Skor (0-100)</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {companyAssessment.feedback && (
                          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                            <span className="text-[10px] font-bold uppercase text-slate-500 block">
                              Catatan / Ulasan Khusus Mentor DUDI:
                            </span>
                            <p className="text-xs text-slate-800 mt-1 italic leading-relaxed">
                              &ldquo;{companyAssessment.feedback}&rdquo;
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-12 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                        <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                        <h4 className="text-sm font-bold text-slate-700">Belum Ada Penilaian Eksternal</h4>
                        <p className="text-xs text-slate-500 mt-1">
                          Mentor industri di {selectedPlacement.company?.name} belum menyelesaikan input nilai akhir
                          magang.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 3: Rekap Nilai Akhir Gabungan */}
                {activeTab === 'rekap' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Box Internal */}
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          Nilai Internal (Sekolah) — Bobot 40%
                        </span>
                        <div className="flex items-baseline justify-between mt-2">
                          <span className="text-2xl font-black text-slate-900 font-mono">
                            {hasAllScores ? calculatedFinalScore : '-'}
                          </span>
                          <span className="text-xs text-slate-500 font-bold">
                            Kontribusi: {hasAllScores ? (calculatedFinalScore * 0.4).toFixed(1) : '0'} Poin
                          </span>
                        </div>
                      </div>

                      {/* Box Eksternal */}
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          Nilai Eksternal (DUDI) — Bobot 60%
                        </span>
                        <div className="flex items-baseline justify-between mt-2">
                          <span className="text-2xl font-black text-slate-900 font-mono">
                            {companyAssessment ? companyAssessment.finalScore : '-'}
                          </span>
                          <span className="text-xs text-slate-500 font-bold">
                            Kontribusi:{' '}
                            {companyAssessment ? (companyAssessment.finalScore * 0.6).toFixed(1) : '0'} Poin
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Total Combined */}
                    <div className="p-6 bg-gradient-to-r from-teal-50 to-emerald-50 rounded-2xl border border-teal-200 text-center space-y-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-[#00695C]">
                        NILAI AKHIR GABUNGAN PKL RESMI
                      </span>
                      <div className="text-4xl font-black text-[#004D40] font-mono">
                        {combinedScoreData?.score ||
                          (hasAllScores && companyAssessment
                            ? (calculatedFinalScore * 0.4 + companyAssessment.finalScore * 0.6).toFixed(1)
                            : '-')}
                      </div>
                      <p className="text-xs font-bold text-slate-700">
                        Predikat:{' '}
                        <span className="text-emerald-700 font-black">
                          {combinedScoreData?.predicate || '-'}
                        </span>
                      </p>
                    </div>

                    <div className="flex justify-end pt-2">
                      <Link
                        href={`/laporan/cetak/${selectedPlacement.id}`}
                        target="_blank"
                        className="px-5 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-md shadow-teal-900/20 cursor-pointer"
                      >
                        <Printer className="w-4 h-4" /> Buka Lembar Cetak Nilai Resmi
                      </Link>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-slate-400 py-16 text-center">
                Pilih siswa di sebelah kiri untuk mulai mengisi rubrik penilaian.
              </p>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
