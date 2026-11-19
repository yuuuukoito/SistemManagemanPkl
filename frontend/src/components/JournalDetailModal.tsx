'use client';

import React, { useState, useEffect } from 'react';
import { api, getBackendBaseUrl } from '@/lib/api';
import { useAuth } from '@/lib/authContext';
import { useToast } from '@/lib/toastContext';
import {
  X,
  Calendar,
  Clock,
  User,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Send,
  MessageSquare,
  Paperclip,
} from 'lucide-react';

interface JournalDetailModalProps {
  journalId?: number | null;
  initialJournal?: any | null;
  onClose: () => void;
  onStatusUpdated?: () => void;
}

export const JournalDetailModal: React.FC<JournalDetailModalProps> = ({
  journalId,
  initialJournal,
  onClose,
  onStatusUpdated,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [journal, setJournal] = useState<any>(initialJournal || null);
  const [loading, setLoading] = useState<boolean>(!initialJournal && !!journalId);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Review state for Teacher / Mentor
  const [reviewStatus, setReviewStatus] = useState<'DISETUJUI' | 'PERLU_REVISI'>('DISETUJUI');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewMessage, setReviewMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Comment state
  const [commentText, setCommentText] = useState<string>('');
  const [submittingComment, setSubmittingComment] = useState<boolean>(false);

  const fetchJournalDetail = async (id: number) => {
    setLoading(true);
    setErrorMsg('');
    const res = await api.get(`/journals/${id}`);
    if (res.success && res.data) {
      setJournal(res.data);
      if (res.data.status === 'PERLU_REVISI') {
        setReviewStatus('PERLU_REVISI');
      }
    } else {
      setErrorMsg(res.message || 'Gagal memuat detail jurnal.');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (journalId) {
      fetchJournalDetail(journalId);
    } else if (initialJournal) {
      setJournal(initialJournal);
      if (initialJournal.status === 'PERLU_REVISI') {
        setReviewStatus('PERLU_REVISI');
      }
    }
  }, [journalId, initialJournal]);

  const canReview = user?.role === 'TEACHER' || user?.role === 'COMPANY_SUPERVISOR' || user?.role === 'ADMIN_PKL' || user?.role === 'SUPER_ADMIN';

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!journal) return;
    setSubmittingReview(true);
    setReviewMessage(null);

    const res = await api.patch(`/journals/${journal.id}/review`, {
      status: reviewStatus,
      comment: reviewComment,
    });

    if (res.success) {
      setReviewMessage({ type: 'success', text: `Jurnal berhasil diubah menjadi ${reviewStatus}.` });
      setReviewComment('');
      fetchJournalDetail(journal.id);
      if (onStatusUpdated) onStatusUpdated();
    } else {
      setReviewMessage({ type: 'error', text: res.message || 'Gagal menyimpan keputusan review.' });
    }
    setSubmittingReview(false);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!journal || !commentText.trim()) return;
    setSubmittingComment(true);

    const res = await api.post(`/journals/${journal.id}/comments`, { comment: commentText.trim() });
    if (res.success) {
      showToast('success', 'Catatan berhasil ditambahkan ke jurnal.', 3000, 'Catatan Terkirim');
      setCommentText('');
      fetchJournalDetail(journal.id);
      if (onStatusUpdated) onStatusUpdated();
    } else {
      showToast('error', res.message || 'Gagal menambahkan catatan.', 4000, 'Gagal');
    }
    setSubmittingComment(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 relative my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
              Detail Jurnal Kegiatan Harian
            </span>
            <h2 className="font-extrabold text-slate-900 text-lg mt-1">
              {journal ? journal.activityTitle : 'Memuat Jurnal...'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {reviewMessage && (
          <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
            reviewMessage.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}>
            {reviewMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
            {reviewMessage.text}
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
            Memuat rincian jurnal...
          </div>
        ) : errorMsg ? (
          <div className="py-8 text-center text-rose-600 text-xs font-bold bg-rose-50 rounded-2xl border border-rose-200">
            {errorMsg}
          </div>
        ) : journal ? (
          <div className="space-y-5 text-xs">
            {/* Meta Student & Date Banner */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-indigo-700 text-white font-black text-sm flex items-center justify-center shadow-sm">
                  {journal.student?.user?.name ? journal.student.user.name.charAt(0).toUpperCase() : 'S'}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">{journal.student?.user?.name || 'Siswa'}</h3>
                  <p className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                    <span><User className="w-3 h-3 inline mr-1" />{journal.student?.className || '-'}</span>
                    <span>•</span>
                    <span><Building2 className="w-3 h-3 inline mr-1" />{journal.placement?.company?.name || 'Tempat PKL'}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1">
                <div className="flex flex-wrap justify-end gap-1.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    (journal.teacherStatus || journal.status) === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                    (journal.teacherStatus || journal.status) === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    Guru: {journal.teacherStatus || journal.status}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    (journal.mentorStatus || journal.status) === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                    (journal.mentorStatus || journal.status) === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    Mentor: {journal.mentorStatus || journal.status}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                  <Calendar className="w-3 h-3 inline mr-1" />
                  {new Date(journal.date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} ({journal.startTime || '08:00'} - {journal.endTime || '17:00'})
                </p>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 className="font-bold text-slate-400 uppercase tracking-wider text-[11px] mb-1">Rincian Deskripsi Kegiatan:</h4>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-slate-800 whitespace-pre-line leading-relaxed">
                {journal.activityDesc}
              </div>
            </div>

            {/* Output & Obstacles Grid */}
            {(journal.results || journal.obstacles) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {journal.results && (
                  <div className="bg-emerald-50/70 border border-emerald-100 p-3.5 rounded-2xl">
                    <b className="text-emerald-800 uppercase text-[10px] tracking-wider block mb-1">Hasil / Output Kerja:</b>
                    <p className="text-emerald-950 font-medium">{journal.results}</p>
                  </div>
                )}
                {journal.obstacles && (
                  <div className="bg-rose-50/70 border border-rose-100 p-3.5 rounded-2xl">
                    <b className="text-rose-800 uppercase text-[10px] tracking-wider block mb-1">Kendala & Solusi:</b>
                    <p className="text-rose-950 font-medium">{journal.obstacles}</p>
                  </div>
                )}
              </div>
            )}

            {/* Photos / Attachments */}
            {journal.attachments && journal.attachments.length > 0 && (
              <div className="pt-2">
                <h4 className="font-bold text-slate-400 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5 text-indigo-500" />
                  Foto Lampiran Dokumentasi ({journal.attachments.length}):
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {journal.attachments.map((att: any) => (
                    <a
                      key={att.id}
                      href={`${getBackendBaseUrl()}${att.filePath}`}
                      target="_blank"
                      rel="noreferrer"
                      className="group rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 hover:border-indigo-500 transition block relative"
                    >
                      <img
                        src={`${getBackendBaseUrl()}${att.filePath}`}
                        alt={att.fileName || 'Dokumentasi'}
                        className="w-full h-28 object-cover group-hover:scale-105 transition"
                      />
                      <span className="p-1 text-[10px] text-slate-500 truncate block text-center bg-white/90">
                        {att.fileName || 'Lihat Foto'}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Comments Thread */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-indigo-600" />
                <h4 className="font-bold text-slate-800 text-xs">
                  Catatan Bimbingan & Diskusi ({journal.comments?.length || 0})
                </h4>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {journal.comments && journal.comments.length > 0 ? (
                  journal.comments.map((c: any) => (
                    <div key={c.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-slate-800">{c.user.name} ({c.user.role})</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(c.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{c.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-[11px] text-slate-400 italic">Belum ada komentar dari pembimbing.</p>
                )}
              </div>

              {/* Reply box */}
              <form onSubmit={handleAddComment} className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Tambahkan catatan atau respon..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={submittingComment || !commentText.trim()}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {submittingComment ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  Kirim
                </button>
              </form>
            </div>

            {/* Teacher / Mentor Review Form */}
            {canReview && (
              <form onSubmit={handleReviewSubmit} className="pt-4 border-t border-slate-200 space-y-3 bg-indigo-50/40 p-4 rounded-2xl">
                <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600" /> Form Keputusan & Validasi Pembimbing
                </h4>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setReviewStatus('DISETUJUI')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      reviewStatus === 'DISETUJUI'
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Setujui Jurnal
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewStatus('PERLU_REVISI')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      reviewStatus === 'PERLU_REVISI'
                        ? 'bg-rose-600 border-rose-600 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4" /> Minta Revisi
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Masukkan saran / alasan revisi (opsional)..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-indigo-500"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {submittingReview && <Loader2 className="w-4 h-4 animate-spin" />}
                    Simpan Keputusan Validasi
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
