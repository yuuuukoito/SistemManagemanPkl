'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api, getBackendBaseUrl } from '@/lib/api';
import {
  FileCheck2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  X,
  ArrowLeft,
  Calendar,
  Building2,
  User,
} from 'lucide-react';

export default function GuruReviewJurnalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const journalId = resolvedParams.id;
  const router = useRouter();

  const [journal, setJournal] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Review Form State
  const [reviewStatus, setReviewStatus] = useState<'DISETUJUI' | 'PERLU_REVISI'>('DISETUJUI');
  const [reviewComment, setReviewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadJournalDetail = async () => {
    setLoading(true);
    setErrorMsg('');
    const res = await api.get(`/journals/${journalId}`);
    if (res.success && res.data) {
      setJournal(res.data);
      if (res.data.status === 'PERLU_REVISI') {
        setReviewStatus('PERLU_REVISI');
      }
    } else {
      setErrorMsg(res.message || 'Jurnal tidak ditemukan.');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadJournalDetail();
  }, [journalId]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!journal) return;
    setSubmitting(true);
    setMessage(null);

    const res = await api.patch(`/journals/${journal.id}/review`, {
      status: reviewStatus,
      comment: reviewComment,
    });

    if (res.success) {
      setMessage({ type: 'success', text: `Jurnal berhasil diubah menjadi ${reviewStatus}.` });
      setReviewComment('');
      loadJournalDetail();
    } else {
      setMessage({ type: 'error', text: res.message || 'Gagal mereview jurnal.' });
    }
    setSubmitting(false);
  };

  return (
    <DashboardLayout allowedRoles={['TEACHER', 'COMPANY_SUPERVISOR', 'ADMIN_PKL', 'SUPER_ADMIN']}>
      <div className="max-w-4xl space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/guru/review-jurnal')}
            className="p-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-600 transition flex items-center gap-1.5 text-xs font-bold shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar Jurnal
          </button>
        </div>

        {message && (
          <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
            message.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}>
            {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
            {message.text}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
            Memuat detail jurnal harian...
          </div>
        ) : errorMsg ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center text-rose-800 space-y-3">
            <AlertTriangle className="w-8 h-8 text-rose-600 mx-auto" />
            <h3 className="font-bold text-base">{errorMsg}</h3>
            <p className="text-xs text-rose-700">Jurnal yang dicari mungkin telah dihapus atau tidak tersedia.</p>
          </div>
        ) : journal ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Journal Content */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-indigo-700 text-white font-black text-base flex items-center justify-center shadow-md shadow-indigo-200">
                    {journal.student?.user?.name ? journal.student.user.name.charAt(0).toUpperCase() : 'S'}
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">{journal.student?.user?.name}</h2>
                    <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span><User className="w-3 h-3 inline mr-1" />{journal.student?.className || 'Siswa PKL'}</span>
                      <span>•</span>
                      <span><Building2 className="w-3 h-3 inline mr-1" />{journal.placement?.company?.name || 'DUDI'}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                    (journal.teacherStatus || journal.status) === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                    (journal.teacherStatus || journal.status) === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    Guru: {journal.teacherStatus || journal.status}
                  </span>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                    (journal.mentorStatus || journal.status) === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                    (journal.mentorStatus || journal.status) === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    Mentor: {journal.mentorStatus || journal.status}
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  Tanggal Kegiatan: <b className="text-slate-800">{new Date(journal.date).toLocaleDateString('id-ID', { dateStyle: 'full' })}</b>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">{journal.activityTitle}</h3>
                  <p className="text-xs text-slate-700 mt-2 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    {journal.activityDesc}
                  </p>
                </div>

                {journal.results && (
                  <div className="bg-emerald-50/70 border border-emerald-100 p-3.5 rounded-xl text-xs">
                    <b className="text-emerald-800 block mb-1">Hasil yang Dicapai:</b>
                    <p className="text-emerald-900">{journal.results}</p>
                  </div>
                )}

                {journal.obstacles && (
                  <div className="bg-rose-50/70 border border-rose-100 p-3.5 rounded-xl text-xs">
                    <b className="text-rose-800 block mb-1">Kendala & Solusi:</b>
                    <p className="text-rose-900">{journal.obstacles}</p>
                  </div>
                )}

                {/* Attachments */}
                {journal.attachments && journal.attachments.length > 0 && (
                  <div className="pt-3 border-t border-slate-100">
                    <h4 className="text-xs font-bold text-slate-700 mb-2">Foto Dokumentasi Kegiatan ({journal.attachments.length}):</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {journal.attachments.map((att: any) => (
                        <a
                          key={att.id}
                          href={`${getBackendBaseUrl()}${att.filePath}`}
                          target="_blank"
                          rel="noreferrer"
                          className="group rounded-xl overflow-hidden border border-slate-200 hover:border-indigo-500 transition block"
                        >
                          <img
                            src={`${getBackendBaseUrl()}${att.filePath}`}
                            alt={att.fileName || 'Dokumentasi'}
                            className="w-full h-28 object-cover group-hover:scale-105 transition"
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Comment Thread */}
                {journal.comments && journal.comments.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 space-y-2">
                    <h4 className="text-xs font-bold text-slate-800">Catatan Diskusi & Revisi Sebelumnya ({journal.comments.length}):</h4>
                    {journal.comments.map((c: any) => (
                      <div key={c.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-slate-800">{c.user.name} ({c.user.role})</span>
                          <span className="text-[10px] text-slate-400">{new Date(c.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-slate-600">{c.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right 1 Col: Review Form */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-fit space-y-4">
              <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3">Form Verifikasi Pembimbing</h3>

              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">Keputusan Review</label>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setReviewStatus('DISETUJUI')}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold border transition flex items-center gap-2 cursor-pointer ${
                        reviewStatus === 'DISETUJUI'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-sm'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Setujui Jurnal
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewStatus('PERLU_REVISI')}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold border transition flex items-center gap-2 cursor-pointer ${
                        reviewStatus === 'PERLU_REVISI'
                          ? 'bg-rose-50 border-rose-500 text-rose-800 shadow-sm'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" /> Minta Perbaikan (Revisi)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan / Feedback Pembimbing
                  </label>
                  <textarea
                    rows={4}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Tuliskan masukan atau alasan revisi..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCheck2 className="w-4 h-4" />}
                  Simpan Keputusan Review
                </button>
              </form>
            </div>
          </div>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
