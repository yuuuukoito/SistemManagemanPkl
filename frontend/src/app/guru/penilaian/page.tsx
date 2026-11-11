'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import { Award, CheckCircle2, Edit, Save, Loader2, User, Building2, Star, ShieldCheck, GraduationCap } from 'lucide-react';

export default function GuruPenilaianPage() {
  const [placements, setPlacements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlacement, setSelectedPlacement] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  // Rubrik Penilaian Sekolah (40% Bobot)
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
              Penilaian Siswa (Aspek Sekolah)
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1.5 rounded-xl bg-teal-50 border border-teal-200/80 text-[#00695C] text-xs font-bold flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5" /> Bobot Sekolah: 40% • DUDI: 60%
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

          {/* Grading Form */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            {selectedPlacement ? (
              <form onSubmit={handleSave} className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-black text-slate-900 text-base">{selectedPlacement.student?.user?.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {selectedPlacement.student?.className} • NIS: {selectedPlacement.student?.nis} • {selectedPlacement.company?.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black border ${getPredikat(calculatedFinalScore, hasAllScores).color}`}
                    >
                      Status: {getPredikat(calculatedFinalScore, hasAllScores).label}
                    </span>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">NILAI AKHIR</span>
                      <div className="text-2xl font-black text-[#00695C] font-mono leading-none">
                        {hasAllScores ? calculatedFinalScore : '-'}
                      </div>
                    </div>
                  </div>
                </div>

                {message && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    {message}
                  </div>
                )}

                <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Rubrik Penilaian Aspek Sekolah
                  </h4>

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
                    Simpan Nilai Sekolah
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-xs text-slate-400 py-16 text-center">Pilih siswa di sebelah kiri untuk mulai mengisi rubrik penilaian.</p>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
