'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { api } from '@/lib/api';
import {
  SlidersHorizontal,
  X,
  Plus,
  Trash2,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Building2,
  Star,
  Award,
} from 'lucide-react';

interface AspectItem {
  id?: number;
  aspectName: string;
  score: number | string;
  weight: number | string;
  notes?: string;
}

interface AdminEditAssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  placementId: number;
  studentName: string;
  nis: string;
  className: string;
  companyName: string;
  onSuccess: () => void;
}

export const AdminEditAssessmentModal: React.FC<AdminEditAssessmentModalProps> = ({
  isOpen,
  onClose,
  placementId,
  studentName,
  nis,
  className,
  companyName,
  onSuccess,
}) => {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [applyToAllPlacements, setApplyToAllPlacements] = useState(false);

  // Active Tab: 'TEACHER' (Internal Sekolah) | 'COMPANY' (Eksternal Industri)
  const [evaluatorType, setEvaluatorType] = useState<'TEACHER' | 'COMPANY'>('TEACHER');

  // Details for both types
  const [teacherAspects, setTeacherAspects] = useState<AspectItem[]>([]);
  const [teacherFeedback, setTeacherFeedback] = useState('');

  const [companyAspects, setCompanyAspects] = useState<AspectItem[]>([]);
  const [companyFeedback, setCompanyFeedback] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const defaultTeacherTemplates: AspectItem[] = [
    { aspectName: 'Kedisiplinan & Presensi Kehadiran', score: 85, weight: 1.0, notes: 'Kehadiran dan kepatuhan jam kerja DUDI' },
    { aspectName: 'Kelengkapan & Ketepatan Jurnal Harian', score: 85, weight: 1.0, notes: 'Ketertiban mengisi logbook harian' },
    { aspectName: 'Sikap, Etika & Komunikasi', score: 85, weight: 1.0, notes: 'Santun, beretika, dan komunikatif di industri' },
    { aspectName: 'Penyusunan Naskah Laporan Akhir PKL', score: 85, weight: 1.0, notes: 'Struktur dan kelengkapan dokumentasi' },
  ];

  const defaultCompanyTemplates: AspectItem[] = [
    { aspectName: '[Hard Skill] Penguasaan Alat & SOP Industri', score: 85, weight: 1.0, notes: 'Keterampilan operasional & K3' },
    { aspectName: '[Hard Skill] Kualitas & Hasil Kerja Lapangan', score: 85, weight: 1.0, notes: 'Akurasi dan standar mutu pekerjaan' },
    { aspectName: '[Soft Skill] Kedisiplinan & Sikap Kerja', score: 85, weight: 1.0, notes: 'Ketepatan waktu dan komitmen kerja' },
    { aspectName: '[Soft Skill] Inisiatif & Kerjasama Tim', score: 85, weight: 1.0, notes: 'Proaktif dan kolaboratif dengan tim' },
  ];

  useEffect(() => {
    if (isOpen && placementId) {
      setLoading(true);
      setMessage(null);
      api
        .get(`/assessments/placement/${placementId}`)
        .then((res) => {
          if (res?.success && res.data) {
            const tAss = res.data.assessments?.find((a: any) => a.evaluatorType === 'TEACHER');
            const cAss = res.data.assessments?.find((a: any) => a.evaluatorType === 'COMPANY');

            if (tAss && tAss.details && tAss.details.length > 0) {
              setTeacherAspects(tAss.details.map((d: any) => ({
                id: d.id,
                aspectName: d.aspectName,
                score: d.score,
                weight: d.weight || 1.0,
                notes: d.notes || '',
              })));
              setTeacherFeedback(tAss.feedback || '');
            } else {
              setTeacherAspects(defaultTeacherTemplates);
              setTeacherFeedback('');
            }

            if (cAss && cAss.details && cAss.details.length > 0) {
              setCompanyAspects(cAss.details.map((d: any) => ({
                id: d.id,
                aspectName: d.aspectName,
                score: d.score,
                weight: d.weight || 1.0,
                notes: d.notes || '',
              })));
              setCompanyFeedback(cAss.feedback || '');
            } else {
              setCompanyAspects(defaultCompanyTemplates);
              setCompanyFeedback('');
            }
          } else {
            setTeacherAspects(defaultTeacherTemplates);
            setCompanyAspects(defaultCompanyTemplates);
          }
        })
        .catch((err) => {
          console.error('Failed to load assessment details for editing:', err);
          setTeacherAspects(defaultTeacherTemplates);
          setCompanyAspects(defaultCompanyTemplates);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isOpen, placementId]);

  if (!isOpen || !mounted) return null;

  const currentAspects = evaluatorType === 'TEACHER' ? teacherAspects : companyAspects;
  const setAspects = evaluatorType === 'TEACHER' ? setTeacherAspects : setCompanyAspects;
  const currentFeedback = evaluatorType === 'TEACHER' ? teacherFeedback : companyFeedback;
  const setFeedback = evaluatorType === 'TEACHER' ? setTeacherFeedback : setCompanyFeedback;

  // Calculate current score
  let totalScoreTimesWeight = 0;
  let totalWeight = 0;
  currentAspects.forEach((a) => {
    const sc = Number(a.score) || 0;
    const wt = Number(a.weight) || 1.0;
    totalScoreTimesWeight += sc * wt;
    totalWeight += wt;
  });
  const currentFinalScore = totalWeight > 0 ? Number((totalScoreTimesWeight / totalWeight).toFixed(2)) : 0;

  // Add new dynamic aspect
  const handleAddAspect = () => {
    const newAspect: AspectItem = {
      aspectName: evaluatorType === 'TEACHER' ? 'Nilai Sikap / Karakter Tambahan' : '[Aspek Khusus] Evaluasi Lapangan',
      score: 85,
      weight: 1.0,
      notes: '',
    };
    setAspects([...currentAspects, newAspect]);
  };

  // Remove aspect
  const handleRemoveAspect = (idx: number) => {
    if (currentAspects.length <= 1) {
      alert('Minimal harus ada 1 aspek penilaian.');
      return;
    }
    const updated = [...currentAspects];
    updated.splice(idx, 1);
    setAspects(updated);
  };

  // Change field
  const handleChangeAspect = (idx: number, field: keyof AspectItem, value: any) => {
    const updated = [...currentAspects];
    if (field === 'score') {
      const num = value === '' ? '' : Math.min(100, Math.max(0, Number(value)));
      updated[idx] = { ...updated[idx], score: num };
    } else if (field === 'weight') {
      updated[idx] = { ...updated[idx], weight: value === '' ? '' : Math.max(0.1, Number(value)) };
    } else if (field === 'aspectName') {
      updated[idx] = { ...updated[idx], aspectName: String(value) };
    } else if (field === 'notes') {
      updated[idx] = { ...updated[idx], notes: String(value) };
    }
    setAspects(updated);
  };

  // Save changes
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    // Validate that all aspect names are non-empty
    const hasEmptyName = currentAspects.some((a) => !a.aspectName || a.aspectName.trim() === '');
    if (hasEmptyName) {
      setMessage({ type: 'error', text: 'Nama komponen/aspek penilaian tidak boleh kosong.' });
      setSaving(false);
      return;
    }

    try {
      const res = await api.post('/assessments', {
        placementId,
        evaluatorType,
        feedback: currentFeedback,
        applyToAllPlacements,
        details: currentAspects.map((a) => ({
          aspectName: a.aspectName.trim(),
          score: Number(a.score) || 0,
          weight: Number(a.weight) || 1.0,
          notes: a.notes || '',
        })),
      });

      if (res.success) {
        setMessage({
          type: 'success',
          text: applyToAllPlacements
            ? `Penilaian berhasil disimpan dan susunan aspek berhasil diterapkan serentak ke SELURUH siswa PKL!`
            : `Penilaian ${evaluatorType === 'TEACHER' ? 'Internal (Sekolah)' : 'Eksternal (DUDI)'} berhasil diperbarui oleh Admin!`,
        });
        onSuccess();
      } else {
        setMessage({ type: 'error', text: res.message || 'Gagal menyimpan penyesuaian nilai.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Terjadi kesalahan sistem saat menyimpan nilai.' });
    } finally {
      setSaving(false);
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full my-auto flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-[#00695C] border border-teal-200/80 flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                Kelola &amp; Sesuaikan Nilai Siswa (Hak Akses Admin)
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {studentName} • NIS: {nis} • {className} • {companyName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Evaluator Type Switcher */}
        <div className="px-5 pt-3 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setEvaluatorType('TEACHER');
                setMessage(null);
              }}
              className={`pb-3 px-3 text-xs font-bold transition border-b-2 cursor-pointer flex items-center gap-1.5 ${
                evaluatorType === 'TEACHER'
                  ? 'border-[#00695C] text-[#00695C]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              1. Nilai Internal (Sekolah — 40%)
            </button>
            <button
              type="button"
              onClick={() => {
                setEvaluatorType('COMPANY');
                setMessage(null);
              }}
              className={`pb-3 px-3 text-xs font-bold transition border-b-2 cursor-pointer flex items-center gap-1.5 ${
                evaluatorType === 'COMPANY'
                  ? 'border-[#00695C] text-[#00695C]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              2. Nilai Eksternal (DUDI — 60%)
            </button>
          </div>

          <div className="pb-3 text-right">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">RATA-RATA SKOR</span>
            <span className="text-base font-black text-[#00695C] font-mono leading-none">{currentFinalScore}</span>
          </div>
        </div>

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {message && (
            <div
              className={`p-3.5 rounded-xl text-xs font-bold flex items-center gap-2 border ${
                message.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {loading ? (
            <div className="py-20 text-center text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin mx-auto mb-2 text-[#00695C]" />
              <p className="text-xs font-bold">Memuat rincian aspek nilai dari database...</p>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Komponen &amp; Aspek Penilaian {evaluatorType === 'TEACHER' ? 'Internal' : 'Eksternal'}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Admin dapat menambah, mengubah nama aspek, menghapus, atau mengganti skor secara bebas.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddAspect}
                  className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-[#00695C] border border-teal-200/80 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Aspek Penilaian
                </button>
              </div>

              {/* Aspect Rows List */}
              <div className="space-y-3">
                {currentAspects.map((asp, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-2 hover:border-teal-300 transition"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-slate-500 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="flex-1">
                        <input
                          type="text"
                          required
                          value={asp.aspectName}
                          onChange={(e) => handleChangeAspect(idx, 'aspectName', e.target.value)}
                          placeholder="Nama Komponen / Aspek yang dinilai (mis: Nilai Sikap, Troubleshooting)..."
                          className="w-full px-3 py-1.5 text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#00695C]"
                        />
                      </div>
                      <div className="w-24 shrink-0 flex items-center gap-1">
                        <span className="text-[10px] text-slate-400 font-bold">Skor:</span>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          required
                          value={asp.score}
                          onChange={(e) => handleChangeAspect(idx, 'score', e.target.value)}
                          className="w-full px-2 py-1.5 text-xs font-mono font-bold text-center bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#00695C]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveAspect(idx)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer shrink-0"
                        title="Hapus Aspek Ini"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 pl-9">
                      <input
                        type="text"
                        value={asp.notes || ''}
                        onChange={(e) => handleChangeAspect(idx, 'notes', e.target.value)}
                        placeholder="Deskripsi / indikator capaian aspek ini (opsional)..."
                        className="flex-1 px-3 py-1 text-[11px] text-slate-600 bg-white border border-slate-200/70 rounded-lg focus:outline-none focus:border-[#00695C]"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Feedback Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Catatan Evaluasi / Rekomendasi Admin
                </label>
                <textarea
                  rows={2}
                  value={currentFeedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Alasan penyesuaian nilai atau catatan resmi tim PKL sekolah..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                />
              </div>

              {/* Checkbox Terapkan ke Seluruh Siswa */}
              <div className="p-3 bg-teal-50/60 border border-teal-200/80 rounded-2xl space-y-1">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyToAllPlacements}
                    onChange={(e) => setApplyToAllPlacements(e.target.checked)}
                    className="accent-[#00695C] w-4 h-4 rounded cursor-pointer"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    Terapkan susunan aspek ini ke SELURUH siswa PKL secara serentak
                  </span>
                </label>
                <p className="text-[11px] text-slate-500 pl-6.5 leading-relaxed">
                  Centang opsi ini jika Anda ingin susunan aspek baru ini otomatis diterapkan ke semua siswa tanpa perlu mengedit satu per satu. Nilai yang sudah ada pada siswa lain tidak akan terhapus.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 cursor-pointer active:scale-95"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Simpan Perubahan Nilai
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
