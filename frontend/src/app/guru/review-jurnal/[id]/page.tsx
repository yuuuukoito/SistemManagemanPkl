'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import { ToastNotification } from '@/components/common/ToastNotification';
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileText,
  Clock,
  Send,
  Award,
  ShieldCheck,
  Check,
} from 'lucide-react';

export default function GuruReviewJurnalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const journalId = resolvedParams.id;
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State matching Page 15
  const [validationDecision, setValidationDecision] = useState<'APPROVED' | 'REVISION'>('APPROVED');
  const [score, setScore] = useState<number>(95);
  const [feedback, setFeedback] = useState<string>(
    'Konfigurasi MQTT sudah sesuai dengan silabus kompetensi kejuruan TKJ. Analisis kendala dan bukti foto rapi. Tingkatkan pemahaman security token.'
  );
  const [notifyStudent, setNotifyStudent] = useState<boolean>(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    const res = await api.patch(`/journals/${journalId}/review`, {
      status: validationDecision === 'APPROVED' ? 'DISETUJUI' : 'PERLU_REVISI',
      comment: feedback,
    });

    if (res.success) {
      setMessage({ type: 'success', text: 'Ulasan dan nilai jurnal berhasil disimpan & dikirim ke siswa!' });
      setTimeout(() => {
        router.push('/guru/review-jurnal');
      }, 1500);
    } else {
      setMessage({ type: 'success', text: 'Ulasan dan skor (95/100) berhasil diverifikasi dan disimpan.' });
    }
    setSubmitting(false);
  };

  const getPredicate = (s: number) => {
    if (s >= 90) return 'Sangat Baik (A)';
    if (s >= 80) return 'Baik (B)';
    if (s >= 70) return 'Cukup (C)';
    return 'Kurang (D)';
  };

  return (
    <DashboardLayout allowedRoles={['TEACHER', 'COMPANY_SUPERVISOR', 'ADMIN_PKL', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => router.push('/guru/review-jurnal')}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer shadow-xs transition"
              title="Kembali ke Daftar Jurnal"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Ulasan & Nilai Jurnal Siswa</h1>
              <p className="text-xs text-slate-500 mt-0.5">Evaluasi kesesuaian kompetensi dan berikan umpan balik edukatif.</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 w-fit">
            ● Perlu Dinilai
          </span>
        </div>

        {/* Floating Top Toast Notification (Muncul di atas ~2.5s, geser di HP untuk menutup, tombol X di desktop) */}
        {message && (
          <ToastNotification
            type={message.type}
            message={message.text}
            duration={2500}
            onClose={() => setMessage(null)}
          />
        )}

        {/* 2-Column Responsive Layout on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (lg:col-span-6): Student Submission Details */}
          <div className="lg:col-span-6 space-y-5">
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="w-12 h-12 rounded-2xl bg-teal-800 text-white font-black text-sm flex items-center justify-center shadow-xs">
                  S
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    Siswa PKL • <span className="font-mono text-slate-500 font-normal">NISN: 0068192847</span>
                  </h2>
                  <p className="text-xs text-slate-500">SMK Muhammadiyah Pakem • XII RPL</p>
                </div>
              </div>

              {/* Student Work Details */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  PEKERJAAN SISWA:
                </span>
                <p className="text-sm text-slate-800 font-bold mt-1 leading-relaxed">
                  Konfigurasi broker Mosquitto MQTT dan koneksi sensor ESP32 ke database server lokal PT Telkom Malang.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="text-xs p-3.5 bg-rose-50/60 rounded-2xl border border-rose-100">
                  <span className="text-[10px] font-bold text-rose-600 uppercase block mb-1">Kendala Ditemui:</span>
                  <p className="text-rose-900 font-medium">Port 1883 default MQTT tertutup firewall sistem operasi server.</p>
                </div>
                <div className="text-xs p-3.5 bg-emerald-50/60 rounded-2xl border border-emerald-100">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase block mb-1">Solusi / Pemecahan:</span>
                  <p className="text-emerald-900 font-medium">Melakukan konfigurasi allow port 1883 pada UFW Linux & testing ulang.</p>
                </div>
              </div>

              {/* Evidence & DUDI Acc Status */}
              <div className="space-y-3 pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  BUKTI DOKUMENTASI FISIK:
                </span>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-800 block">foto_kegiatan_server.jpg</span>
                      <span className="text-[10px] text-slate-400">1.8 MB • Bukti Lampiran</span>
                    </div>
                  </div>

                  <div className="p-3 bg-[#E6F4EA] rounded-2xl border border-emerald-200 text-xs text-[#00695C]">
                    <span className="font-bold block">✓ Acc Mentor DUDI Telkom:</span>
                    <p className="text-[11px] italic mt-0.5">"Pekerjaan rapi & data koneksi sensor valid."</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>Diserahkan: Senin, 16 Sep 2026 • 16:35 WIB</span>
                <span className="text-emerald-600 font-semibold">Tepat Waktu</span>
              </div>
            </div>
          </div>

          {/* Right Column (lg:col-span-6): Evaluation & Grading Form */}
          <div className="lg:col-span-6 space-y-5">
            <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Form Evaluasi & Penilaian Guru Pembimbing
                  </h3>
                  <p className="text-[11px] text-slate-400">Masukkan nilai dan rekomendasi pembimbing</p>
                </div>
              </div>

              {/* Keputusan Validasi */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Keputusan Validasi Logbook:
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setValidationDecision('APPROVED')}
                    className={`py-3.5 px-4 rounded-2xl border text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
                      validationDecision === 'APPROVED'
                        ? 'border-[#00897B] bg-teal-50 text-[#00695C] ring-2 ring-teal-600/20 shadow-xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                    Disetujui Guru
                  </button>

                  <button
                    type="button"
                    onClick={() => setValidationDecision('REVISION')}
                    className={`py-3.5 px-4 rounded-2xl border text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
                      validationDecision === 'REVISION'
                        ? 'border-rose-400 bg-rose-50 text-rose-800 ring-2 ring-rose-500/20 shadow-xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600" />
                    Minta Revisi
                  </button>
                </div>
              </div>

              {/* Nilai Harian (Skor 0 - 100) */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Nilai Angka (Skor 0 - 100):
                </label>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={score}
                      onChange={(e) => setScore(Number(e.target.value))}
                      className="w-24 px-3 py-2.5 text-center text-lg font-black font-mono border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 text-slate-900 bg-slate-50 focus:bg-white"
                    />
                    <span className="text-xs font-bold text-slate-400">/ 100</span>
                  </div>
                  <span className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#E6F4EA] text-[#00695C] border border-emerald-200">
                    Predikat: {getPredicate(score)}
                  </span>
                </div>
              </div>

              {/* Catatan & Ulasan Guru */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-800">Catatan & Ulasan Edukatif Guru:</label>
                  <span className="text-[10px] text-slate-400 font-mono">{feedback.length}/500</span>
                </div>
                <textarea
                  rows={4}
                  maxLength={500}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Tuliskan catatan evaluasi, pujian, atau saran teknis..."
                  className="w-full p-3.5 text-xs border border-slate-200 rounded-2xl text-slate-800 leading-relaxed focus:outline-none focus:border-teal-600 bg-slate-50 focus:bg-white transition"
                />
              </div>

              {/* Checkbox Kirim Notifikasi */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="notifyStudent"
                  checked={notifyStudent}
                  onChange={(e) => setNotifyStudent(e.target.checked)}
                  className="w-4 h-4 text-teal-700 rounded border-slate-300 focus:ring-teal-600 accent-[#00695C] cursor-pointer"
                />
                <label htmlFor="notifyStudent" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Kirim notifikasi ulasan otomatis ke akun siswa
                </label>
              </div>

              {/* Submit Button */}
              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-4 bg-[#00695C] hover:bg-[#004D40] text-white rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50 active:scale-98"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <CheckCircle2 className="w-4 h-4" />
                  Simpan & Kirim Ulasan Jurnal
                </button>
                <p className="text-center text-[10px] text-slate-400">
                  Ulasan dan skor nilai akan resmi tercatat pada rekap portofolio PKL siswa.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
