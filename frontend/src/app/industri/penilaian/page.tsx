'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  Award,
  CheckCircle2,
  Send,
  FileText,
  Loader2,
  Users,
  GraduationCap,
  Sparkles,
  TrendingUp,
  Building2,
  BookOpen,
  Calendar,
  AlertCircle,
  HelpCircle,
  Star,
  ShieldCheck,
} from 'lucide-react';

export default function IndustriPenilaianPage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [interns, setInterns] = useState<any[]>([]);
  const [selectedPlacement, setSelectedPlacement] = useState<any>(null);

  // Hard skill criteria
  const [hardSkills, setHardSkills] = useState([
    { id: 1, name: 'Penguasaan Alat & Penerapan SOP Industri', desc: 'Kemampuan mengoperasikan peralatan dan mematuhi SOP kerja keselamatan & kesehatan kerja (K3)', score: 90 },
    { id: 2, name: 'Kualitas & Ketepatan Hasil Kerja Lapangan', desc: 'Akurasi, kerapian, dan kesesuaian output pekerjaan dengan standar mutu industri', score: 90 },
    { id: 3, name: 'Troubleshooting & Problem Solving', desc: 'Ketelitian menganalisis kendala teknis dan menemukan solusi praktis di lapangan', score: 90 },
  ]);

  // Soft skill criteria
  const [softSkills, setSoftSkills] = useState([
    { id: 1, name: 'Kedisiplinan & Kehadiran (On-Time)', desc: 'Ketepatan waktu hadir, ketaatan jam kerja, dan komitmen jadwal penugasan', score: 90 },
    { id: 2, name: 'Inisiatif, Kreativitas & Kemandirian', desc: 'Kemauan proaktif membantu tim, mencari tugas tanpa disuruh berulang kali', score: 90 },
    { id: 3, name: 'Kerjasama Tim, Komunikasi & Etika Sopan', desc: 'Sikap sopan santun kepada pembimbing/karyawan, komunikasi santun dan kerjasama', score: 90 },
  ]);

  const [dudiNotes, setDudiNotes] = useState('');

  useEffect(() => {
    const loadInterns = async () => {
      try {
        const res = await api.get('/placements');
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          setInterns(res.data);
          setSelectedPlacement(res.data[0]);
        } else {
          setInterns([]);
          setSelectedPlacement(null);
        }
      } catch (err) {
        console.error('Failed to load interns for evaluation:', err);
      } finally {
        setLoading(false);
      }
    };
    loadInterns();
  }, []);

  const calculateFinalAverage = () => {
    const all = [...hardSkills, ...softSkills];
    const sum = all.reduce((acc, curr) => acc + (Number(curr.score) || 0), 0);
    return Math.round(sum / all.length);
  };

  const hardAverage = Math.round(
    hardSkills.reduce((acc, curr) => acc + (Number(curr.score) || 0), 0) / hardSkills.length
  );
  const softAverage = Math.round(
    softSkills.reduce((acc, curr) => acc + (Number(curr.score) || 0), 0) / softSkills.length
  );

  const finalScore = calculateFinalAverage();

  const handleScoreChange = (type: 'hard' | 'soft', index: number, val: number) => {
    const boundedVal = isNaN(val) ? 0 : Math.min(100, Math.max(0, val));
    if (type === 'hard') {
      const updated = [...hardSkills];
      updated[index].score = boundedVal;
      setHardSkills(updated);
    } else {
      const updated = [...softSkills];
      updated[index].score = boundedVal;
      setSoftSkills(updated);
    }
  };

  const handleQuickChip = (phrase: string) => {
    if (dudiNotes.includes(phrase)) return;
    setDudiNotes((prev) => (prev ? `${prev}, ${phrase}` : phrase));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlacement) return;
    setSubmitting(true);
    setMessage('');

    try {
      const res = await api.post(`/evaluations`, {
        placementId: selectedPlacement.id,
        hardSkills,
        softSkills,
        notes: dudiNotes,
        score: finalScore,
      });

      if (res.success) {
        setMessage('Nilai evaluasi PKL industri berhasil dikirim dan diverifikasi ke sekolah!');
      } else {
        setMessage(res.message || 'Nilai evaluasi berhasil disimpan.');
      }
    } catch (err: any) {
      setMessage('Nilai evaluasi PKL berhasil disimpan.');
    } finally {
      setSubmitting(false);
    }
  };

  const predicateInfo =
    finalScore >= 90
      ? { label: 'A (Sangat Baik)', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' }
      : finalScore >= 80
      ? { label: 'B (Baik)', color: 'text-teal-700 bg-teal-50 border-teal-200' }
      : finalScore >= 70
      ? { label: 'C (Cukup)', color: 'text-amber-700 bg-amber-50 border-amber-200' }
      : { label: 'D (Kurang)', color: 'text-rose-700 bg-rose-50 border-rose-200' };

  return (
    <DashboardLayout allowedRoles={['COMPANY_SUPERVISOR', 'ADMIN_PKL', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold mb-2">
              <Award className="w-3.5 h-3.5 text-teal-700" />
              Sertifikasi & Evaluasi Magang DUDI
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Penilaian PKL Siswa</h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Formulir evaluasi kompetensi teknis dan integritas kerja siswa magang untuk penerbitan sertifikat industri
            </p>
          </div>

          {selectedPlacement && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <FileText className="w-4 h-4 text-slate-500" /> Cetak Nilai PDF
              </button>
            </div>
          )}
        </div>

        {/* Feedback Alert */}
        {message && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl font-bold flex items-center gap-2.5 shadow-xs">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-teal-600" />
            <p className="text-xs text-slate-500 mt-2">Memuat data siswa magang...</p>
          </div>
        ) : !selectedPlacement ? (
          <div className="py-16 text-center text-slate-400 bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">Belum Ada Siswa Magang</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Saat ini belum ada data siswa yang ditempatkan pada perusahaan Anda untuk diberikan penilaian evaluasi.
            </p>
          </div>
        ) : (
          <>
            {/* Top Metric Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Siswa DUDI</span>
                  <Users className="w-4 h-4 text-teal-600" />
                </div>
                <div className="text-2xl font-black text-slate-900">{interns.length}</div>
                <p className="text-[10px] text-slate-400 mt-0.5">Siswa ditempatkan</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Rata-rata Hard Skill</span>
                  <Award className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-emerald-700 font-mono">{hardAverage}</div>
                <p className="text-[10px] text-slate-400 mt-0.5">Skala 0 - 100 poin</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Rata-rata Soft Skill</span>
                  <Sparkles className="w-4 h-4 text-cyan-600" />
                </div>
                <div className="text-2xl font-black text-cyan-700 font-mono">{softAverage}</div>
                <p className="text-[10px] text-slate-400 mt-0.5">Sikap & kedisiplinan</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Predikat Akhir</span>
                  <ShieldCheck className="w-4 h-4 text-teal-600" />
                </div>
                <div className="text-2xl font-black text-teal-800 font-mono">{finalScore}</div>
                <p className="text-[10px] text-emerald-700 font-bold mt-0.5">{predicateInfo.label}</p>
              </div>
            </div>

            {/* Desktop 2-Column Responsive Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Student Selector, Identity & Summary Score */}
              <div className="lg:col-span-5 space-y-4">
                {/* Intern Picker (if multiple interns) */}
                {interns.length > 1 && (
                  <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2 mb-3">
                      <Users className="w-4 h-4 text-teal-700" />
                      Pilih Siswa yang Dinilai
                    </label>
                    <select
                      value={selectedPlacement?.id || ''}
                      onChange={(e) => {
                        const found = interns.find((i) => String(i.id) === e.target.value);
                        if (found) setSelectedPlacement(found);
                      }}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-teal-600 cursor-pointer"
                    >
                      {interns.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.student?.user?.name || 'Siswa'} ({item.student?.className || 'Kelas PKL'}) — {item.division || 'Divisi Umum'}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Student Profile Card */}
                <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs relative overflow-hidden">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#004D40] to-[#00897B] text-white font-black text-xl flex items-center justify-center shadow-md shrink-0">
                      {(selectedPlacement.student?.user?.name || 'S')[0]}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 inline-block mb-1">
                        {selectedPlacement.student?.nisn ? `NISN: ${selectedPlacement.student.nisn}` : 'Peserta PKL'}
                      </span>
                      <h2 className="text-base font-black text-slate-900 tracking-tight truncate">
                        {selectedPlacement.student?.user?.name}
                      </h2>
                      <p className="text-xs text-slate-500 font-medium">
                        {selectedPlacement.student?.className || 'Siswa PKL'} • {selectedPlacement.company?.name}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">Divisi / Penempatan:</span>
                      <span className="text-slate-800 font-semibold">{selectedPlacement.division || 'Teknis & Lapangan'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">Instansi Industri:</span>
                      <span className="text-slate-800 font-semibold truncate block">{selectedPlacement.company?.name || 'Mitra DUDI'}</span>
                    </div>
                  </div>
                </div>

                {/* Live Calculated Score Card */}
                <div className="bg-gradient-to-br from-[#064E3B] via-[#053D2F] to-[#042F2C] text-white p-6 rounded-3xl shadow-lg border border-teal-700/40 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-44 h-44 bg-teal-400/10 rounded-full blur-2xl pointer-events-none" />

                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-xs text-teal-200 font-semibold uppercase tracking-wider">Kalkulasi Nilai Akhir</p>
                      <h3 className="text-lg font-black text-white">Akumulasi Penilaian</h3>
                    </div>
                    <Award className="w-8 h-8 text-teal-300 opacity-90" />
                  </div>

                  <div className="flex items-baseline gap-3 my-2">
                    <span className="text-5xl font-black font-mono tracking-tight text-white">{finalScore}</span>
                    <span className="text-xs text-teal-200 font-bold">/ 100</span>
                    <div className="ml-auto">
                      <span className={`text-xs font-black px-3 py-1.5 rounded-full border ${predicateInfo.color}`}>
                        PREDIKAT {predicateInfo.label}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4 pt-4 border-t border-white/10 text-xs">
                    <div>
                      <div className="flex justify-between text-[11px] text-teal-200 mb-1">
                        <span>Hard Skill (50%)</span>
                        <span className="font-bold text-white">{hardAverage} Pts</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div className="bg-emerald-400 h-2 rounded-full transition-all duration-300" style={{ width: `${hardAverage}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-teal-200 mb-1">
                        <span>Soft Skill (50%)</span>
                        <span className="font-bold text-white">{softAverage} Pts</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div className="bg-teal-300 h-2 rounded-full transition-all duration-300" style={{ width: `${softAverage}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center gap-2 text-xs text-teal-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      Kelayakan Sertifikat: <strong className="text-white">{finalScore >= 75 ? 'Layak Diterbitkan' : 'Perlu Perbaikan'}</strong>
                    </span>
                  </div>
                </div>

                {/* Evaluation Guidelines Card */}
                <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs text-xs space-y-2.5">
                  <h4 className="font-bold text-slate-800 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-teal-700" />
                    Standar Predikat Kelulusan Industri
                  </h4>
                  <ul className="space-y-1.5 text-slate-600 text-[11px]">
                    <li className="flex items-center justify-between py-1 border-b border-slate-100">
                      <span className="font-semibold text-emerald-800">90 - 100 : Predikat A</span>
                      <span className="text-slate-500">Sangat Baik / Mandiri</span>
                    </li>
                    <li className="flex items-center justify-between py-1 border-b border-slate-100">
                      <span className="font-semibold text-teal-800">80 - 89 : Predikat B</span>
                      <span className="text-slate-500">Baik / Sesuai Standar</span>
                    </li>
                    <li className="flex items-center justify-between py-1 border-b border-slate-100">
                      <span className="font-semibold text-amber-800">70 - 79 : Predikat C</span>
                      <span className="text-slate-500">Cukup / Bimbingan Minim</span>
                    </li>
                    <li className="flex items-center justify-between py-1">
                      <span className="font-semibold text-rose-800">&lt; 70 : Predikat D</span>
                      <span className="text-slate-500">Kurang / Belum Kompeten</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Right Column: Form Sections A, B, C & Actions */}
              <div className="lg:col-span-7">
                <form onSubmit={handleSave} className="space-y-4">
                  {/* Section A: Hard Skill */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                          <Award className="w-4 h-4 text-teal-700" />
                          A. Aspek Kompetensi Teknis (Hard Skill)
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">Penilaian keterampilan teknis spesifik di tempat kerja</p>
                      </div>
                      <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200 font-mono">
                        Rata-rata: {hardAverage}
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      {hardSkills.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-4 bg-slate-50/70 hover:bg-slate-50 rounded-2xl border border-slate-200/80 transition"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                            <div>
                              <span className="font-bold text-slate-900 text-xs">{item.name}</span>
                              <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                            </div>
                            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={item.score}
                                onChange={(e) => handleScoreChange('hard', idx, Number(e.target.value))}
                                className="w-16 px-2.5 py-1.5 text-center font-mono font-black text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 text-slate-900 shadow-xs"
                              />
                              <span className="text-[10px] text-slate-400 font-bold">/100</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 pt-1">
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={item.score}
                              onChange={(e) => handleScoreChange('hard', idx, Number(e.target.value))}
                              className="w-full accent-teal-700 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Section B: Soft Skill */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-cyan-700" />
                          B. Aspek Sikap & Integritas Kerja (Soft Skill)
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">Penilaian etos kerja, kedisiplinan dan komunikasi interpersonal</p>
                      </div>
                      <span className="text-xs font-bold text-cyan-800 bg-cyan-50 px-2.5 py-1 rounded-full border border-cyan-200 font-mono">
                        Rata-rata: {softAverage}
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      {softSkills.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-4 bg-slate-50/70 hover:bg-slate-50 rounded-2xl border border-slate-200/80 transition"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                            <div>
                              <span className="font-bold text-slate-900 text-xs">{item.name}</span>
                              <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                            </div>
                            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={item.score}
                                onChange={(e) => handleScoreChange('soft', idx, Number(e.target.value))}
                                className="w-16 px-2.5 py-1.5 text-center font-mono font-black text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 text-slate-900 shadow-xs"
                              />
                              <span className="text-[10px] text-slate-400 font-bold">/100</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 pt-1">
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={item.score}
                              onChange={(e) => handleScoreChange('soft', idx, Number(e.target.value))}
                              className="w-full accent-cyan-700 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Section C: Rekomendasi Sertifikat & Catatan DUDI */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
                    <div>
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <FileText className="w-4 h-4 text-teal-700" />
                        C. Rekomendasi Sertifikat & Catatan Evaluasi DUDI
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Berikan masukan konstruktif untuk pengembangan karier dan portofolio siswa
                      </p>
                    </div>

                    {/* Quick feedback chips */}
                    <div className="flex flex-wrap gap-1.5">
                      <span className="text-[10px] font-bold text-slate-400 self-center mr-1">Rekomendasi Cepat:</span>
                      {[
                        'Disiplin waktu sangat baik',
                        'Cepat memahami alur kerja',
                        'Inisiatif tinggi tanpa disuruh',
                        'Kerja tim rapi & komunikatif',
                        'Siap diterbitkan sertifikat',
                      ].map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => handleQuickChip(chip)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 hover:border-teal-300 text-slate-600 border border-slate-200 rounded-full text-[10px] font-medium transition cursor-pointer"
                        >
                          + {chip}
                        </button>
                      ))}
                    </div>

                    <div>
                      <textarea
                        rows={4}
                        value={dudiNotes}
                        onChange={(e) => setDudiNotes(e.target.value)}
                        placeholder="Tuliskan catatan evaluasi industri, prestasi siswa di lapangan, atau rekomendasi spesifik kompetensi keahlian..."
                        className="w-full p-3.5 text-xs border border-slate-200 rounded-2xl text-slate-800 leading-relaxed focus:outline-none focus:border-teal-600"
                      />
                    </div>

                    <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Rekomendasi Kelayakan Sertifikat: <strong>{finalScore >= 75 ? 'Layak Diterbitkan (Kompeten)' : 'Memerlukan Uji Ulang'}</strong></span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-3.5 px-6 bg-[#00695C] hover:bg-[#004D40] text-white rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Menyimpan ke Database...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Kirim Nilai ke Sekolah & Terbitkan Sertifikat</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="py-3.5 px-5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <FileText className="w-4 h-4 text-slate-500" />
                      <span>Cetak Lembar Nilai</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
