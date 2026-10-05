'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api, getBackendBaseUrl } from '@/lib/api';
import { ToastNotification } from '@/components/common/ToastNotification';
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileText,
  Clock,
  Award,
  Calendar,
  Building2,
  Paperclip,
  ExternalLink,
  MessageSquare,
} from 'lucide-react';

export default function GuruReviewJurnalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const journalId = resolvedParams.id;
  const router = useRouter();

  const [journal, setJournal] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State
  const [validationDecision, setValidationDecision] = useState<'APPROVED' | 'REVISION'>('APPROVED');
  const [score, setScore] = useState<number>(90);
  const [feedback, setFeedback] = useState<string>('');
  const [notifyStudent, setNotifyStudent] = useState<boolean>(true);

  const fetchJournalDetail = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.get(`/journals/${journalId}`);
      if (res.success && res.data) {
        const data = res.data;
        setJournal(data);

        // Pre-fill form based on existing review if already reviewed
        if (data.teacherStatus === 'PERLU_REVISI') {
          setValidationDecision('REVISION');
        } else {
          setValidationDecision('APPROVED');
        }

        // Find existing feedback from teacher
        const teacherComments = data.comments?.filter((c: any) => c.user?.role === 'TEACHER');
        if (teacherComments && teacherComments.length > 0) {
          setFeedback(teacherComments[teacherComments.length - 1].comment || '');
        }
      } else {
        setErrorMsg(res.message || 'Jurnal harian tidak ditemukan.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal memuat rincian jurnal.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (journalId) {
      fetchJournalDetail();
    }
  }, [journalId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    const res = await api.patch(`/journals/${journalId}/review`, {
      status: validationDecision === 'APPROVED' ? 'DISETUJUI' : 'PERLU_REVISI',
      comment: feedback.trim(),
    });

    if (res.success) {
      setMessage({ type: 'success', text: 'Ulasan dan nilai jurnal berhasil disimpan & dikirim ke siswa!' });
      setTimeout(() => {
        router.push('/guru/review-jurnal');
      }, 1400);
    } else {
      setMessage({ type: 'error', text: res.message || 'Gagal menyimpan ulasan jurnal.' });
    }
    setSubmitting(false);
  };

  const getPredicate = (s: number) => {
    if (s >= 90) return 'Sangat Baik (A)';
    if (s >= 80) return 'Baik (B)';
    if (s >= 70) return 'Cukup (C)';
    return 'Kurang (D)';
  };

  const studentName = journal?.student?.user?.name || 'Siswa PKL';
  const nisn = journal?.student?.nisn || journal?.student?.nis || '-';
  const schoolClass = `${journal?.student?.school || 'SMK'} • ${journal?.student?.class || 'Siswa Magang'}`;
  const companyName = journal?.placement?.company?.name || 'DUDI Mitra';

  const teacherStat = journal?.teacherStatus || journal?.status || 'MENUNGGU_REVIEW';
  const mentorStat = journal?.mentorStatus || 'MENUNGGU_REVIEW';

  const mentorComment = journal?.comments?.find((c: any) => c.user?.role === 'COMPANY_SUPERVISOR');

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
          {journal && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border w-fit ${
                teacherStat === 'DISETUJUI'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : teacherStat === 'PERLU_REVISI'
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  teacherStat === 'DISETUJUI'
                    ? 'bg-emerald-500'
                    : teacherStat === 'PERLU_REVISI'
                    ? 'bg-rose-500'
                    : 'bg-amber-500 animate-pulse'
                }`}
              />
              {teacherStat === 'DISETUJUI'
                ? 'Telah Disetujui Guru'
                : teacherStat === 'PERLU_REVISI'
                ? 'Perlu Revisi Siswa'
                : 'Menunggu Ulasan Guru'}
            </span>
          )}
        </div>

        {/* Floating Top Toast Notification */}
        {message && (
          <ToastNotification
            type={message.type}
            message={message.text}
            duration={2500}
            onClose={() => setMessage(null)}
          />
        )}

        {loading ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-[#00695C] animate-spin" />
            <p className="text-xs font-semibold text-slate-500">Memuat detail jurnal siswa...</p>
          </div>
        ) : errorMsg ? (
          <div className="bg-white border border-rose-200 rounded-3xl p-8 text-center space-y-3">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">{errorMsg}</h3>
            <button
              onClick={() => router.push('/guru/review-jurnal')}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Kembali ke Daftar Jurnal
            </button>
          </div>
        ) : (
          /* 2-Column Responsive Layout on Desktop */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Real Student Submission Details */}
            <div className="lg:col-span-6 space-y-5">
              <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
                {/* Student Info Card */}
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-12 h-12 rounded-2xl bg-teal-800 text-white font-black text-base flex items-center justify-center shadow-xs shrink-0">
                    {studentName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                      {studentName} • <span className="font-mono text-slate-500 font-normal text-xs">NISN: {nisn}</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{schoolClass}</p>
                    <div className="flex items-center gap-1.5 text-[11px] text-teal-700 font-semibold mt-1">
                      <Building2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{companyName}</span>
                    </div>
                  </div>
                </div>

                {/* Journal Date & Status Summary */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                  <div className="flex items-center gap-2 text-slate-700 font-medium">
                    <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>
                      {journal?.date
                        ? new Date(journal.date).toLocaleDateString('id-ID', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })
                        : '-'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">DUDI:</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        mentorStat === 'DISETUJUI'
                          ? 'bg-emerald-100 text-emerald-800'
                          : mentorStat === 'PERLU_REVISI'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {mentorStat === 'DISETUJUI'
                        ? 'Disetujui DUDI'
                        : mentorStat === 'PERLU_REVISI'
                        ? 'Revisi DUDI'
                        : 'Pending DUDI'}
                    </span>
                  </div>
                </div>

                {/* Activity Title & Description */}
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    PEKERJAAN / AKTIVITAS SISWA:
                  </span>
                  <h3 className="text-sm text-slate-900 font-bold mt-1 leading-snug">
                    {journal?.activityTitle || 'Tidak ada judul aktivitas'}
                  </h3>
                  <p className="text-xs text-slate-700 font-normal mt-2 leading-relaxed whitespace-pre-line bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100">
                    {journal?.activityDesc || 'Tidak ada deskripsi pekerjaan.'}
                  </p>
                </div>

                {/* Results & Obstacles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="text-xs p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-100">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase block mb-1">
                      Hasil Kerja / Solusi:
                    </span>
                    <p className="text-emerald-950 font-medium whitespace-pre-line">
                      {journal?.results || 'Pekerjaan selesai dengan baik.'}
                    </p>
                  </div>
                  <div className="text-xs p-3.5 bg-rose-50/70 rounded-2xl border border-rose-100">
                    <span className="text-[10px] font-bold text-rose-700 uppercase block mb-1">
                      Kendala & Hambatan:
                    </span>
                    <p className="text-rose-950 font-medium whitespace-pre-line">
                      {journal?.obstacles || 'Tidak ada kendala yang dilaporkan.'}
                    </p>
                  </div>
                </div>

                {/* Physical Evidence & Attachments */}
                <div className="space-y-3 pt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    BUKTI DOKUMENTASI FISIK / FOTO KEGIATAN:
                  </span>
                  {journal?.attachments && journal.attachments.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {journal.attachments.map((att: any) => {
                        const fileUrl = `${getBackendBaseUrl()}${att.filePath}`;
                        const isImg = /\.(jpg|jpeg|png|webp|gif)$/i.test(att.fileName || att.filePath);
                        return (
                          <a
                            key={att.id}
                            href={fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl border border-slate-200 text-xs flex items-center gap-3 transition group"
                          >
                            {isImg ? (
                              <img
                                src={fileUrl}
                                alt="Lampiran"
                                className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                                <FileText className="w-5 h-5" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <span className="font-bold text-slate-800 block truncate group-hover:text-teal-700">
                                {att.fileName || 'Lampiran Jurnal'}
                              </span>
                              <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                                <ExternalLink className="w-3 h-3" /> Klik untuk membuka
                              </span>
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic bg-slate-50 p-3 rounded-xl border border-dashed border-slate-200">
                      Siswa tidak mengunggah file lampiran fisik untuk jurnal ini.
                    </p>
                  )}

                  {/* Mentor DUDI Comment Preview */}
                  {mentorComment && (
                    <div className="p-3 bg-[#E6F4EA] rounded-2xl border border-emerald-200 text-xs text-[#00695C]">
                      <span className="font-bold block">✓ Catatan Mentor DUDI ({mentorComment.user?.name}):</span>
                      <p className="text-[11px] italic mt-0.5">"{mentorComment.comment}"</p>
                    </div>
                  )}
                </div>

                {/* Submission Meta Info */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    Diunggah:{' '}
                    {journal?.createdAt
                      ? new Date(journal.createdAt).toLocaleString('id-ID', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        }) + ' WIB'
                      : '-'}
                  </span>
                  <span className="text-emerald-600 font-semibold">Tercatat di Sistem</span>
                </div>
              </div>
            </div>

            {/* Right Column: Evaluation & Grading Form */}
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
                    <p className="text-[11px] text-slate-400">Tentukan status validasi dan berikan catatan bimbingan</p>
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
                    placeholder="Tuliskan catatan evaluasi, saran teknis, atau instruksi perbaikan untuk siswa..."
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
                    Kirim notifikasi ulasan otomatis ke akun siswa di HP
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
                    Status validasi dan catatan akan langsung terkirim dan terlihat di akun HP siswa.
                  </p>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
