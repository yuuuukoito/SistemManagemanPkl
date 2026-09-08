'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api, getBackendBaseUrl } from '@/lib/api';
import {
  FileCheck2,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Search,
  Loader2,
  Send,
  X,
  Clock,
  User,
} from 'lucide-react';

export default function GuruReviewJurnalPage() {
  const [journals, setJournals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  
  // Review Modal State
  const [selectedJournal, setSelectedJournal] = useState<any>(null);
  const [reviewStatus, setReviewStatus] = useState<'DISETUJUI' | 'PERLU_REVISI'>('DISETUJUI');
  const [reviewComment, setReviewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadJournals = async () => {
    setLoading(true);
    let query = `?search=${encodeURIComponent(search)}`;
    if (statusFilter) query += `&status=${encodeURIComponent(statusFilter)}`;

    const res = await api.get(`/journals${query}`);
    if (res.success && res.data) {
      setJournals(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadJournals();
  }, [statusFilter]);

  const handleOpenReview = (j: any) => {
    setSelectedJournal(j);
    setReviewStatus('DISETUJUI');
    setReviewComment('');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJournal) return;
    setSubmitting(true);

    const res = await api.patch(`/journals/${selectedJournal.id}/review`, {
      status: reviewStatus,
      comment: reviewComment,
    });

    if (res.success) {
      setSelectedJournal(null);
      loadJournals();
    } else {
      alert(res.message || 'Gagal mereview jurnal.');
    }
    setSubmitting(false);
  };

  return (
    <DashboardLayout allowedRoles={['TEACHER', 'COMPANY_SUPERVISOR', 'ADMIN_PKL', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Review & Verifikasi Jurnal PKL</h1>
          <p className="text-xs text-slate-500 mt-1">
            Evaluasi aktivitas harian yang diunggah siswa, berikan persetujuan (*approval*), atau minta perbaikan beserta catatan bimbingan.
          </p>
        </div>

        {/* Filter bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari aktivitas atau nama siswa..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="">Semua Status</option>
              <option value="MENUNGGU_REVIEW">Menunggu Review</option>
              <option value="DISETUJUI">Disetujui</option>
              <option value="PERLU_REVISI">Perlu Revisi</option>
            </select>
          </div>
        </div>

        {/* Journals Grid */}
        <div className="space-y-4">
          {loading ? (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
              Memuat data jurnal...
            </div>
          ) : journals.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200">
              Tidak ada jurnal yang sesuai dengan filter.
            </div>
          ) : (
            journals.map((j) => (
              <div key={j.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                      {j.student.user.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-800">{j.student.user.name}</div>
                      <div className="text-[11px] text-slate-400">{j.placement?.company?.name} • {new Date(j.date).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      (j.teacherStatus || j.status) === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                      (j.teacherStatus || j.status) === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      Guru: {j.teacherStatus || j.status}
                    </span>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      (j.mentorStatus || j.status) === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                      (j.mentorStatus || j.status) === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      Mentor: {j.mentorStatus || j.status}
                    </span>
                    <button
                      onClick={() => handleOpenReview(j)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                    >
                      Beri Review Guru
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <h3 className="font-bold text-slate-900 text-sm">{j.activityTitle}</h3>
                  <p className="text-slate-600 whitespace-pre-line leading-relaxed">{j.activityDesc}</p>

                  {j.results && (
                    <p className="text-emerald-700 font-medium">
                      <b>Hasil:</b> {j.results}
                    </p>
                  )}
                  {j.obstacles && (
                    <p className="text-rose-700 font-medium">
                      <b>Kendala:</b> {j.obstacles}
                    </p>
                  )}

                  {/* Photos */}
                  {j.attachments && j.attachments.length > 0 && (
                    <div className="flex gap-2 pt-2">
                      {j.attachments.map((att: any) => (
                        <a
                          key={att.id}
                          href={`${getBackendBaseUrl()}${att.filePath}`}
                          target="_blank"
                          className="border border-slate-200 rounded-lg overflow-hidden"
                        >
                          <img src={`${getBackendBaseUrl()}${att.filePath}`} alt="Lampiran" className="w-16 h-16 object-cover" />
                        </a>
                      ))}
                    </div>
                  )}

                  {/* Existing Comments */}
                  {j.comments && j.comments.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-500">Catatan Diskusi:</span>
                      {j.comments.map((c: any) => (
                        <div key={c.id} className="p-2 rounded-lg bg-slate-50 text-[11px]">
                          <b className="text-slate-800">{c.user.name}:</b> <span className="text-slate-600">{c.comment}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal Review */}
        {selectedJournal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Verifikasi Jurnal Kegiatan</h3>
                  <p className="text-xs text-slate-500">Siswa: <b>{selectedJournal.student.user.name}</b></p>
                </div>
                <button onClick={() => setSelectedJournal(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                <p className="font-bold text-slate-800">{selectedJournal.activityTitle}</p>
                <p className="text-slate-500 mt-1 line-clamp-2">{selectedJournal.activityDesc}</p>
              </div>

              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Keputusan Review</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setReviewStatus('DISETUJUI')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        reviewStatus === 'DISETUJUI'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Setujui Jurnal
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewStatus('PERLU_REVISI')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        reviewStatus === 'PERLU_REVISI'
                          ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-sm'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4 text-rose-600" /> Minta Perbaikan (Revisi)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan / Saran / Feedback Pembimbing
                  </label>
                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Tuliskan catatan arahan bimbingan kepada siswa..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedJournal(null)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition flex items-center gap-1.5"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Simpan Keputusan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
