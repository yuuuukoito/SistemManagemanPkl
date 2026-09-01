'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import { Award, CheckCircle2, Save, Loader2 } from 'lucide-react';

export default function IndustriPenilaianPage() {
  const [placements, setPlacements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlacement, setSelectedPlacement] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  // Rubrik Penilaian Industri (DUDI)
  const defaultAspects = [
    { aspectName: 'Kompetensi Teknis & Kualitas Kerja', score: 90, weight: 0.30, notes: 'Penguasaan tool dan kualitas hasil kode' },
    { aspectName: 'Inisiatif & Problem Solving', score: 88, weight: 0.25, notes: 'Kecepatan mencari solusi kendala' },
    { aspectName: 'Tanggung Jawab & Ketepatan Deadline', score: 92, weight: 0.25, notes: 'Task selesai tepat waktu' },
    { aspectName: 'Kerjasama Tim & Budaya Kerja DUDI', score: 90, weight: 0.20, notes: 'Kooperatif dan komunikasi baik' },
  ];

  const [aspects, setAspects] = useState<any[]>(defaultAspects);
  const [feedback, setFeedback] = useState('');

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

    const res = await api.get(`/assessments/placement/${p.id}`);
    if (res.success && res.data) {
      const compAss = res.data.assessments?.find((a: any) => a.evaluatorType === 'COMPANY');
      if (compAss && compAss.details?.length > 0) {
        setAspects(compAss.details);
        setFeedback(compAss.feedback || '');
      } else {
        setAspects(defaultAspects);
        setFeedback('');
      }
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleScoreChange = (index: number, val: number) => {
    const updated = [...aspects];
    updated[index].score = Number(val);
    setAspects(updated);
  };

  // Calculate live score
  let totalScoreTimesWeight = 0;
  let totalWeight = 0;
  for (const a of aspects) {
    totalScoreTimesWeight += (Number(a.score) || 0) * (Number(a.weight) || 1);
    totalWeight += Number(a.weight) || 1;
  }
  const calculatedFinalScore = totalWeight > 0 ? Number((totalScoreTimesWeight / totalWeight).toFixed(2)) : 0;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlacement) return;
    setSubmitting(true);
    setMessage('');

    const res = await api.post('/assessments', {
      placementId: selectedPlacement.id,
      evaluatorType: 'COMPANY',
      feedback,
      details: aspects,
    });

    if (res.success) {
      setMessage('Penilaian industri berhasil disimpan!');
    } else {
      setMessage(res.message || 'Gagal menyimpan penilaian.');
    }
    setSubmitting(false);
  };

  return (
    <DashboardLayout allowedRoles={['COMPANY_SUPERVISOR', 'ADMIN_PKL', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Evaluasi Kinerja Industri (DUDI)</h1>
          <p className="text-xs text-slate-500 mt-1">
            Berikan evaluasi kompetensi teknis, inisiatif, tanggung jawab, dan kedisiplinan kerja siswa magang di perusahaan Anda (Bobot 60%).
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Siswa Selector */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-800 text-sm">Pilih Siswa PKL</h3>
            <div className="space-y-2">
              {placements.map((p) => {
                const isSelected = selectedPlacement?.id === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPlacement(p)}
                    className={`w-full p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-900 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-xs">{p.student.user.name}</div>
                      <div className="text-[11px] text-slate-500">Divisi: {p.division || 'Software'}</div>
                    </div>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form Penilaian DUDI */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            {selectedPlacement ? (
              <form onSubmit={handleSave} className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{selectedPlacement.student.user.name}</h3>
                    <p className="text-xs text-slate-500">
                      {selectedPlacement.student.className} • NIS: {selectedPlacement.student.nis} • {selectedPlacement.company.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">Skor Industri (DUDI)</span>
                    <div className="text-2xl font-black text-indigo-600 font-mono">
                      {calculatedFinalScore}
                    </div>
                  </div>
                </div>

                {message && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    {message}
                  </div>
                )}

                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Rubrik Penilaian Kompetensi Industri
                  </h4>

                  {aspects.map((asp, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-800">{asp.aspectName}</span>
                        <span className="text-[10px] text-slate-400 font-bold bg-white px-2 py-0.5 rounded border border-slate-200">
                          Bobot: {(Number(asp.weight) * 100).toFixed(0)}%
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          step="1"
                          value={asp.score}
                          onChange={(e) => handleScoreChange(idx, Number(e.target.value))}
                          className="flex-1 accent-indigo-600 cursor-pointer"
                        />
                        <div className="w-16">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={asp.score}
                            onChange={(e) => handleScoreChange(idx, Number(e.target.value))}
                            className="w-full px-2.5 py-1 text-xs font-mono font-bold text-center bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan Kinerja & Rekomendasi Mentor Industri
                  </label>
                  <textarea
                    rows={3}
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Berikan umpan balik mengenai penguasaan teknis, inisiatif, dan kesiapan kerja siswa..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Simpan Nilai Industri
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-xs text-slate-400 py-12 text-center">Pilih siswa di sebelah kiri untuk menilai.</p>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
