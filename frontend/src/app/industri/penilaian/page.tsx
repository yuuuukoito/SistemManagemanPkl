'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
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
  UserCheck,
  Clock,
  Printer,
  ChevronRight,
} from 'lucide-react';

const defaultHardSkillTemplates = [
  { id: 1, name: 'Penguasaan Alat & Penerapan SOP Industri', desc: 'Kemampuan mengoperasikan peralatan dan mematuhi SOP kerja keselamatan & kesehatan kerja (K3)', score: '' as any },
  { id: 2, name: 'Kualitas & Ketepatan Hasil Kerja Lapangan', desc: 'Akurasi, kerapian, dan kesesuaian output pekerjaan dengan standar mutu industri', score: '' as any },
  { id: 3, name: 'Troubleshooting & Problem Solving', desc: 'Ketelitian menganalisis kendala teknis dan menemukan solusi praktis di lapangan', score: '' as any },
];

const defaultSoftSkillTemplates = [
  { id: 1, name: 'Kedisiplinan & Kehadiran (On-Time)', desc: 'Ketepatan waktu hadir, ketaatan jam kerja, dan komitmen jadwal penugasan', score: '' as any },
  { id: 2, name: 'Inisiatif, Kreativitas & Kemandirian', desc: 'Kemauan proaktif membantu tim, mencari tugas tanpa disuruh berulang kali', score: '' as any },
  { id: 3, name: 'Kerjasama Tim, Komunikasi & Etika Sopan', desc: 'Sikap sopan santun kepada pembimbing/karyawan, komunikasi santun dan kerjasama', score: '' as any },
];

export default function IndustriPenilaianPage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [interns, setInterns] = useState<any[]>([]);
  const [selectedPlacement, setSelectedPlacement] = useState<any>(null);

  // Hard skill criteria
  const [hardSkills, setHardSkills] = useState(defaultHardSkillTemplates);

  // Soft skill criteria
  const [softSkills, setSoftSkills] = useState(defaultSoftSkillTemplates);

  const [dudiNotes, setDudiNotes] = useState('');
  const [isSavedInDb, setIsSavedInDb] = useState(false);

  // Function to load assessment details for a specific placement
  const applyAssessmentToForm = (assessment: any | null) => {
    if (assessment && assessment.details && assessment.details.length > 0) {
      setIsSavedInDb(true);
      setDudiNotes(assessment.feedback || '');

      // Parse hard skills & soft skills from saved details
      const loadedHard: any[] = [];
      const loadedSoft: any[] = [];

      assessment.details.forEach((d: any, idx: number) => {
        const cleanName = d.aspectName.replace(/^\[(Hard|Soft)\s*Skill\]\s*/i, '');
        const item = {
          id: idx + 1,
          name: cleanName,
          desc: d.notes || '',
          score: d.score !== undefined && d.score !== null ? Number(d.score) : '',
        };
        if (d.aspectName.toLowerCase().includes('soft') || idx >= 3) {
          loadedSoft.push(item);
        } else {
          loadedHard.push(item);
        }
      });

      if (loadedHard.length > 0) {
        setHardSkills(loadedHard);
      } else {
        setHardSkills(defaultHardSkillTemplates);
      }

      if (loadedSoft.length > 0) {
        setSoftSkills(loadedSoft);
      } else {
        setSoftSkills(defaultSoftSkillTemplates);
      }
    } else {
      setIsSavedInDb(false);
      setHardSkills(defaultHardSkillTemplates.map((h) => ({ ...h, score: '' })));
      setSoftSkills(defaultSoftSkillTemplates.map((s) => ({ ...s, score: '' })));
      setDudiNotes('');
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/placements');
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        // Fetch assessments for all placements concurrently
        const placementsWithAssessments = await Promise.all(
          res.data.map(async (p: any) => {
            try {
              const assRes = await api.get(`/assessments/placement/${p.id}`);
              if (assRes.success && assRes.data) {
                const companyAss = assRes.data.assessments?.find(
                  (a: any) => a.evaluatorType === 'COMPANY'
                );
                return {
                  ...p,
                  companyAssessment: companyAss || null,
                  teacherAssessment: assRes.data.assessments?.find(
                    (a: any) => a.evaluatorType === 'TEACHER'
                  ) || null,
                  combinedScore: assRes.data.combinedScore || null,
                  finalPredicate: assRes.data.finalPredicate || null,
                };
              }
            } catch (e) {
              console.warn(`Failed to fetch assessment for placement ${p.id}:`, e);
            }
            return { ...p, companyAssessment: null };
          })
        );

        setInterns(placementsWithAssessments);

        // Keep previously selected placement or pick first
        const currentId = selectedPlacement?.id;
        const initial = currentId
          ? placementsWithAssessments.find((i) => i.id === currentId) || placementsWithAssessments[0]
          : placementsWithAssessments[0];

        setSelectedPlacement(initial);
        applyAssessmentToForm(initial?.companyAssessment);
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

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectPlacement = (placement: any) => {
    setSelectedPlacement(placement);
    setMessage(null);
    applyAssessmentToForm(placement.companyAssessment);
  };

  // Check if all criteria are filled
  const hasAllScores = [...hardSkills, ...softSkills].every(
    (item) => item.score !== '' && item.score !== null && !isNaN(Number(item.score))
  );

  const calculateFinalAverage = () => {
    if (!hasAllScores) return 0;
    const all = [...hardSkills, ...softSkills];
    const sum = all.reduce((acc, curr) => acc + (Number(curr.score) || 0), 0);
    return Math.round(sum / (all.length || 1));
  };

  const hardAverage = Math.round(
    hardSkills.reduce((acc, curr) => acc + (Number(curr.score) || 0), 0) / (hardSkills.length || 1)
  );
  const softAverage = Math.round(
    softSkills.reduce((acc, curr) => acc + (Number(curr.score) || 0), 0) / (softSkills.length || 1)
  );

  const finalScore = calculateFinalAverage();

  const handleScoreChange = (type: 'hard' | 'soft', index: number, val: any) => {
    const boundedVal = val === '' ? '' : isNaN(Number(val)) ? '' : Math.min(100, Math.max(0, Number(val)));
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

    if (!hasAllScores) {
      setMessage({
        type: 'error',
        text: 'Harap lengkapi seluruh kriteria nilai kompetensi teknis & etika industri (0 - 100) sebelum menyimpan evaluasi.',
      });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    const details = [
      ...hardSkills.map((h) => ({
        aspectName: `[Hard Skill] ${h.name}`,
        score: Number(h.score) || 0,
        weight: 1.0,
        notes: h.desc,
      })),
      ...softSkills.map((s) => ({
        aspectName: `[Soft Skill] ${s.name}`,
        score: Number(s.score) || 0,
        weight: 1.0,
        notes: s.desc,
      })),
    ];

    try {
      const res = await api.post(`/assessments`, {
        placementId: selectedPlacement.id,
        evaluatorType: 'COMPANY',
        feedback: dudiNotes,
        details,
        hardSkills,
        softSkills,
        score: finalScore,
      });

      if (res.success) {
        setMessage({
          type: 'success',
          text: `Nilai evaluasi PKL untuk ${selectedPlacement.student?.user?.name || 'siswa'} berhasil disimpan dan diverifikasi ke sekolah!`,
        });
        setIsSavedInDb(true);

        // Update the interns state locally
        setInterns((prev) =>
          prev.map((i) =>
            i.id === selectedPlacement.id
              ? {
                  ...i,
                  companyAssessment: {
                    finalScore,
                    predicate: predicateInfo.label,
                    feedback: dudiNotes,
                    details,
                  },
                }
              : i
          )
        );
      } else {
        setMessage({
          type: 'error',
          text: res.message || 'Gagal menyimpan nilai evaluasi.',
        });
      }
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || 'Terjadi kesalahan saat menyimpan nilai evaluasi.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const predicateInfo = useMemo(() => {
    if (!hasAllScores) {
      return { label: 'Belum Dinilai', color: 'text-slate-600 bg-slate-100 border-slate-300' };
    }
    if (finalScore >= 90) {
      return { label: 'A (Sangat Baik)', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    }
    if (finalScore >= 80) {
      return { label: 'B (Baik)', color: 'text-teal-700 bg-teal-50 border-teal-200' };
    }
    if (finalScore >= 70) {
      return { label: 'C (Cukup)', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    }
    return { label: 'D (Kurang)', color: 'text-rose-700 bg-rose-50 border-rose-200' };
  }, [finalScore, hasAllScores]);

  // Real aggregate statistics of interns in this company
  const evaluatedInterns = interns.filter((i) => Boolean(i.companyAssessment));
  const evaluatedCount = evaluatedInterns.length;
  const totalCount = interns.length;
  const overallAvgScore =
    evaluatedCount > 0
      ? Math.round(
          evaluatedInterns.reduce((acc, curr) => acc + (Number(curr.companyAssessment?.finalScore) || 0), 0) /
            evaluatedCount
        )
      : null;

  return (
    <DashboardLayout allowedRoles={['COMPANY_SUPERVISOR', 'ADMIN_PKL', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Penilaian Eksternal Siswa Magang (DUDI)
            </h1>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="px-3.5 py-1.5 rounded-xl bg-teal-50 border border-teal-200/80 text-[#00695C] text-xs font-bold flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" /> Penilaian Eksternal Industri • Bobot 60% Nilai Akhir
            </span>
            {selectedPlacement && (
              <Link
                href={`/laporan/cetak/${selectedPlacement.id}`}
                target="_blank"
                className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <Printer className="w-4 h-4 text-slate-500" /> Cetak Lembar Nilai
              </Link>
            )}
          </div>
        </div>

        {/* Feedback Alert */}
        {message && (
          <div
            className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2.5 shadow-xs border ${
              message.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-teal-600" />
            <p className="text-xs text-slate-500 mt-2">Memuat data penempatan siswa & riwayat nilai...</p>
          </div>
        ) : interns.length === 0 ? (
          <div className="py-16 text-center text-slate-400 bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">Belum Ada Siswa Ditempatkan</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Saat ini belum ada data siswa yang didaftarkan pada penempatan industri perusahaan Anda.
            </p>
          </div>
        ) : (
          <>
            {/* Real Dynamic Top Metric Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Siswa DUDI</span>
                  <Users className="w-4 h-4 text-teal-600" />
                </div>
                <div className="text-2xl font-black text-slate-900">{totalCount}</div>
                <p className="text-[10px] text-slate-400 mt-0.5">Siswa terdaftar magang</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Status Evaluasi</span>
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-emerald-700 font-mono">
                  {evaluatedCount} / {totalCount}
                </div>
                <p className="text-[10px] text-emerald-700 font-bold mt-0.5">
                  {evaluatedCount === totalCount ? 'Semua siswa sudah dinilai' : `${totalCount - evaluatedCount} siswa belum dinilai`}
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Rata-rata Nilai DUDI</span>
                  <Award className="w-4 h-4 text-cyan-600" />
                </div>
                <div className="text-2xl font-black text-cyan-700 font-mono">
                  {overallAvgScore !== null ? overallAvgScore : '-'}
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {overallAvgScore !== null ? 'Skala 0 - 100 poin (Tersimpan)' : 'Belum ada nilai tersimpan'}
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Siswa Terpilih</span>
                  <ShieldCheck className="w-4 h-4 text-teal-600" />
                </div>
                <div className="text-2xl font-black text-teal-800 font-mono">{hasAllScores ? finalScore : '-'}</div>
                <p className="text-[10px] text-teal-700 font-bold mt-0.5">{predicateInfo.label}</p>
              </div>
            </div>

            {/* Desktop 2-Column Responsive Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Student Selector, Identity & Summary Score */}
              <div className="lg:col-span-5 space-y-4">
                {/* Intern Picker Tabs / Selector */}
                <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between mb-3">
                    <span className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-teal-700" />
                      Pilih Siswa Magang ({interns.length})
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      Klik nama siswa di bawah
                    </span>
                  </label>

                  {/* Student list selection pills */}
                  <div className="space-y-2">
                    {interns.map((item) => {
                      const isSelected = selectedPlacement?.id === item.id;
                      const hasAss = Boolean(item.companyAssessment);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectPlacement(item)}
                          className={`w-full text-left p-3 rounded-2xl border transition flex items-center justify-between gap-3 cursor-pointer ${
                            isSelected
                              ? 'bg-teal-50/80 border-teal-500 shadow-xs ring-1 ring-teal-500'
                              : 'bg-slate-50/60 hover:bg-slate-100/80 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-9 h-9 rounded-xl font-black text-xs flex items-center justify-center shrink-0 ${
                                isSelected
                                  ? 'bg-teal-700 text-white'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {(item.student?.user?.name || 'S')[0]}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-black text-slate-900 truncate">
                                {item.student?.user?.name || 'Siswa'}
                              </p>
                              <p className="text-[10px] text-slate-500 truncate">
                                {item.student?.className || 'Kelas'} • {item.division || 'Divisi Magang'}
                              </p>
                            </div>
                          </div>

                          <div className="shrink-0 text-right">
                            {hasAss ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                {item.companyAssessment.finalScore} Pts
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                <Clock className="w-3 h-3 text-amber-500" />
                                Belum Dinilai
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Student Full Placement Card */}
                {selectedPlacement && (
                  <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs relative overflow-hidden space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#004D40] to-[#00897B] text-white font-black text-xl flex items-center justify-center shadow-md shrink-0">
                        {(selectedPlacement.student?.user?.name || 'S')[0]}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 inline-block">
                            {selectedPlacement.student?.nisn ? `NISN: ${selectedPlacement.student.nisn}` : 'Peserta PKL'}
                          </span>
                          {isSavedInDb ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                              ✓ Nilai Tersimpan
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
                              Draf / Belum Disimpan
                            </span>
                          )}
                        </div>
                        <h2 className="text-base font-black text-slate-900 tracking-tight truncate">
                          {selectedPlacement.student?.user?.name}
                        </h2>
                        <p className="text-xs text-slate-500 font-medium">
                          {selectedPlacement.student?.className || 'Siswa PKL'} • {selectedPlacement.student?.major || 'Kompetensi Keahlian'}
                        </p>
                      </div>
                    </div>

                    {/* Detailed Placement Metadata */}
                    <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">Divisi Penempatan:</span>
                        <span className="text-slate-800 font-semibold">{selectedPlacement.division || 'Teknis Lapangan'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">Mitra Industri:</span>
                        <span className="text-slate-800 font-semibold truncate block">{selectedPlacement.company?.name || 'DUDI Mitra'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">Guru Pembimbing:</span>
                        <span className="text-slate-800 font-semibold truncate block">{selectedPlacement.teacher?.user?.name || 'Belum Ditugaskan'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">Periode PKL:</span>
                        <span className="text-slate-800 font-semibold truncate block">{selectedPlacement.period?.name || 'Semester Aktif'}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Live Calculated Score Card */}
                <div className="bg-gradient-to-br from-[#064E3B] via-[#053D2F] to-[#042F2C] text-white p-6 rounded-3xl shadow-lg border border-teal-700/40 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-44 h-44 bg-teal-400/10 rounded-full blur-2xl pointer-events-none" />

                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-xs text-teal-200 font-semibold uppercase tracking-wider">Kalkulasi Nilai DUDI</p>
                      <h3 className="text-lg font-black text-white">Akumulasi Penilaian</h3>
                    </div>
                    <Award className="w-8 h-8 text-teal-300 opacity-90" />
                  </div>

                  <div className="flex items-baseline gap-3 my-2">
                    <span className="text-5xl font-black font-mono tracking-tight text-white">{hasAllScores ? finalScore : '-'}</span>
                    <span className="text-xs text-teal-200 font-bold">/ 100</span>
                    <div className="ml-auto">
                      <span className={`text-xs font-black px-3 py-1.5 rounded-full border ${predicateInfo.color}`}>
                        {hasAllScores ? `PREDIKAT ${predicateInfo.label}` : 'STATUS: BELUM LENGKAP'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4 pt-4 border-t border-white/10 text-xs">
                    <div>
                      <div className="flex justify-between text-[11px] text-teal-200 mb-1">
                        <span>Hard Skill Lapangan (50%)</span>
                        <span className="font-bold text-white">{hasAllScores ? `${hardAverage} Pts` : '-'}</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div className="bg-emerald-400 h-2 rounded-full transition-all duration-300" style={{ width: `${hasAllScores ? hardAverage : 0}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-teal-200 mb-1">
                        <span>Soft Skill & Sikap (50%)</span>
                        <span className="font-bold text-white">{hasAllScores ? `${softAverage} Pts` : '-'}</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div className="bg-teal-300 h-2 rounded-full transition-all duration-300" style={{ width: `${hasAllScores ? softAverage : 0}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center gap-2 text-xs text-teal-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      Kelayakan Sertifikat: <strong className="text-white">{hasAllScores ? (finalScore >= 75 ? 'Layak Diterbitkan (Kompeten)' : 'Perlu Bimbingan Ulang') : 'Menunggu Pengisian Nilai'}</strong>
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
                {selectedPlacement ? (
                  <form onSubmit={handleSave} className="space-y-4">
                    {/* Status Banner */}
                    <div
                      className={`p-4 rounded-3xl border flex items-center justify-between gap-3 text-xs ${
                        isSavedInDb
                          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50/80 border-amber-200 text-amber-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {isSavedInDb ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        ) : (
                          <Clock className="w-5 h-5 text-amber-600 shrink-0" />
                        )}
                        <div>
                          <p className="font-black">
                            {isSavedInDb
                              ? 'Nilai Evaluasi Siswa Ini Sudah Tersimpan'
                              : 'Siswa Ini Belum Memiliki Nilai Evaluasi Tersimpan'}
                          </p>
                          <p className="text-[11px] opacity-80 mt-0.5">
                            {isSavedInDb
                              ? 'Anda dapat mengubah slider di bawah dan menekan tombol simpan untuk memperbarui nilai.'
                              : 'Silakan sesuaikan skor kompetensi teknis dan sikap di bawah lalu simpan nilai.'}
                          </p>
                        </div>
                      </div>
                    </div>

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
                          Rata-rata: {hasAllScores ? hardAverage : '-'}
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
                                  placeholder="0-100"
                                  value={item.score}
                                  onChange={(e) => handleScoreChange('hard', idx, e.target.value)}
                                  className="w-20 px-2.5 py-1.5 text-center font-mono font-black text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 text-slate-900 shadow-xs"
                                />
                                <span className="text-[10px] text-slate-400 font-bold">/100</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 pt-1">
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={item.score === '' ? 0 : item.score}
                                onChange={(e) => handleScoreChange('hard', idx, e.target.value)}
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
                          Rata-rata: {hasAllScores ? softAverage : '-'}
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
                                  placeholder="0-100"
                                  value={item.score}
                                  onChange={(e) => handleScoreChange('soft', idx, e.target.value)}
                                  className="w-20 px-2.5 py-1.5 text-center font-mono font-black text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 text-slate-900 shadow-xs"
                                />
                                <span className="text-[10px] text-slate-400 font-bold">/100</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 pt-1">
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={item.score === '' ? 0 : item.score}
                                onChange={(e) => handleScoreChange('soft', idx, e.target.value)}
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
                          Berikan masukan konstruktif untuk pengembangan portofolio dan karier siswa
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
                          placeholder="Tuliskan catatan evaluasi industri, pencapaian teknis siswa selama magang, atau rekomendasi keahlian khusus..."
                          className="w-full p-3.5 text-xs border border-slate-200 rounded-2xl text-slate-800 leading-relaxed focus:outline-none focus:border-teal-600"
                        />
                      </div>

                      <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 font-bold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>
                          Rekomendasi Kelayakan Sertifikat:{' '}
                          <strong>{finalScore >= 75 ? 'Layak Diterbitkan (Kompeten)' : 'Memerlukan Uji Ulang'}</strong>
                        </span>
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

                      <Link
                        href={`/laporan/cetak/${selectedPlacement.id}`}
                        target="_blank"
                        className="py-3.5 px-5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                      >
                        <FileText className="w-4 h-4 text-slate-500" />
                        <span>Lihat Lembar Nilai</span>
                      </Link>
                    </div>
                  </form>
                ) : (
                  <div className="p-10 bg-white border border-slate-200 rounded-3xl text-center text-slate-400">
                    <p className="text-xs">Pilih salah satu siswa di sebelah kiri untuk mulai mengisi penilaian.</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
