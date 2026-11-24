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
  Sparkles,
  Info,
} from 'lucide-react';

interface AspectTemplateItem {
  aspectName: string;
  score: number | string;
  weight: number | string;
  notes?: string;
}

interface AdminGlobalRubricModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminGlobalRubricModal: React.FC<AdminGlobalRubricModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Tab: 'TEACHER' | 'COMPANY'
  const [evaluatorType, setEvaluatorType] = useState<'TEACHER' | 'COMPANY'>('TEACHER');

  const [teacherAspects, setTeacherAspects] = useState<AspectTemplateItem[]>([]);
  const [companyAspects, setCompanyAspects] = useState<AspectTemplateItem[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      setMessage(null);
      api
        .get('/assessments/rubric-template')
        .then((res) => {
          if (res?.success && res.data) {
            if (Array.isArray(res.data.teacherAspects) && res.data.teacherAspects.length > 0) {
              setTeacherAspects(res.data.teacherAspects);
            } else {
              setTeacherAspects([
                { aspectName: 'Kedisiplinan & Presensi Kehadiran', score: 85, weight: 1.0, notes: 'Kehadiran dan kepatuhan jam kerja DUDI' },
                { aspectName: 'Kelengkapan & Ketepatan Jurnal Harian', score: 85, weight: 1.0, notes: 'Ketertiban mengisi logbook harian' },
                { aspectName: 'Sikap, Etika & Komunikasi', score: 85, weight: 1.0, notes: 'Santun, beretika, dan komunikatif di industri' },
                { aspectName: 'Penyusunan Naskah Laporan Akhir PKL', score: 85, weight: 1.0, notes: 'Struktur dan kelengkapan dokumentasi' },
              ]);
            }

            if (Array.isArray(res.data.companyAspects) && res.data.companyAspects.length > 0) {
              setCompanyAspects(res.data.companyAspects);
            } else {
              setCompanyAspects([
                { aspectName: '[Hard Skill] Penguasaan Alat & SOP Industri', score: 85, weight: 1.0, notes: 'Keterampilan operasional & K3' },
                { aspectName: '[Hard Skill] Kualitas & Hasil Kerja Lapangan', score: 85, weight: 1.0, notes: 'Akurasi dan standar mutu pekerjaan' },
                { aspectName: '[Soft Skill] Kedisiplinan & Sikap Kerja', score: 85, weight: 1.0, notes: 'Ketepatan waktu dan komitmen kerja' },
                { aspectName: '[Soft Skill] Inisiatif & Kerjasama Tim', score: 85, weight: 1.0, notes: 'Proaktif dan kolaboratif dengan tim' },
              ]);
            }
          }
        })
        .catch((err) => {
          console.error('Failed to load rubric template:', err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  const currentAspects = evaluatorType === 'TEACHER' ? teacherAspects : companyAspects;
  const setAspects = evaluatorType === 'TEACHER' ? setTeacherAspects : setCompanyAspects;

  const handleAddAspect = () => {
    const newAspect: AspectTemplateItem = {
      aspectName: evaluatorType === 'TEACHER' ? 'Nilai Karakter / Sikap Tambahan' : '[Kompetensi] Keahlian Tambahan',
      score: 85,
      weight: 1.0,
      notes: '',
    };
    setAspects([...currentAspects, newAspect]);
  };

  const handleRemoveAspect = (idx: number) => {
    if (currentAspects.length <= 1) {
      alert('Minimal harus ada 1 aspek penilaian.');
      return;
    }
    const updated = [...currentAspects];
    updated.splice(idx, 1);
    setAspects(updated);
  };

  const handleChangeAspect = (idx: number, field: keyof AspectTemplateItem, value: any) => {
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

  const handleSave = async (applyToAll: boolean) => {
    // Validate empty names
    const allTeacherValid = teacherAspects.every((a) => a.aspectName && a.aspectName.trim().length > 0);
    const allCompanyValid = companyAspects.every((a) => a.aspectName && a.aspectName.trim().length > 0);

    if (!allTeacherValid || !allCompanyValid) {
      setMessage({ type: 'error', text: 'Nama aspek penilaian tidak boleh kosong.' });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const res = await api.post('/assessments/rubric-template', {
        teacherAspects: teacherAspects.map((a) => ({
          aspectName: a.aspectName.trim(),
          score: Number(a.score) || 85,
          weight: Number(a.weight) || 1.0,
          notes: a.notes || '',
        })),
        companyAspects: companyAspects.map((a) => ({
          aspectName: a.aspectName.trim(),
          score: Number(a.score) || 85,
          weight: Number(a.weight) || 1.0,
          notes: a.notes || '',
        })),
        applyToAllPlacements: applyToAll,
      });

      if (res.success) {
        setMessage({
          type: 'success',
          text: applyToAll
            ? 'Standar rubrik berhasil disimpan dan susunan aspek telah diterapkan serentak ke SELURUH siswa PKL!'
            : 'Standar rubrik berhasil disimpan sebagai template baku sistem.',
        });
        onSuccess();
      } else {
        setMessage({ type: 'error', text: res.message || 'Gagal menyimpan standar rubrik.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Terjadi kesalahan sistem saat menyimpan rubrik.' });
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
            <div className="w-10 h-10 rounded-2xl bg-teal-50 text-[#00695C] border border-teal-200/80 flex items-center justify-center shadow-2xs">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                Atur Standar Rubrik Penilaian (Serentak Semua Siswa)
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Kelola komponen &amp; aspek penilaian PKL secara global tanpa perlu mengedit satu per satu.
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

        {/* Info Banner */}
        <div className="px-5 py-3 bg-teal-50/70 border-b border-teal-100 flex items-start gap-2.5 text-xs text-teal-900">
          <Info className="w-4 h-4 text-[#00695C] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <b>Informasi:</b> Anda dapat menambah aspek nilai baru (misalnya <i>Nilai Sikap</i>, <i>Presentasi Sidang</i>, atau <i>Keahlian Khusus</i>). Klik tombol <b>"Simpan &amp; Terapkan ke Semua Siswa"</b> untuk langsung memperbarui seluruh lembar nilai siswa sekaligus. Nilai yang sudah dimasukkan sebelumnya tetap aman.
          </p>
        </div>

        {/* Tab Switcher */}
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
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-mono">
                {teacherAspects.length} Aspek
              </span>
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
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-mono">
                {companyAspects.length} Aspek
              </span>
            </button>
          </div>
        </div>

        {/* Body */}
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
              <p className="text-xs font-bold">Memuat konfigurasi template rubrik...</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Daftar Aspek Penilaian {evaluatorType === 'TEACHER' ? 'Internal (Sekolah)' : 'Eksternal (DUDI)'}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Setiap aspek akan otomatis menjadi instrumen penilaian bagi guru pembimbing dan pembimbing industri.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddAspect}
                  className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-[#00695C] border border-teal-200/80 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Aspek Baru
                </button>
              </div>

              {/* Aspect Rows */}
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
                          placeholder="Nama Komponen / Aspek yang dinilai..."
                          className="w-full px-3 py-1.5 text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#00695C]"
                        />
                      </div>
                      <div className="w-24 shrink-0 flex items-center gap-1">
                        <span className="text-[10px] text-slate-400 font-bold">Bobot:</span>
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          max="10"
                          required
                          value={asp.weight}
                          onChange={(e) => handleChangeAspect(idx, 'weight', e.target.value)}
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
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/70 rounded-xl transition cursor-pointer order-last sm:order-first"
          >
            Tutup
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={saving || loading}
              onClick={() => handleSave(false)}
              className="px-3.5 py-2.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              Simpan Sebagai Template Saja
            </button>
            <button
              type="button"
              disabled={saving || loading}
              onClick={() => handleSave(true)}
              className="px-5 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-md shadow-teal-900/20 cursor-pointer active:scale-95"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-teal-200" />}
              Simpan &amp; Terapkan ke Semua Siswa
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
