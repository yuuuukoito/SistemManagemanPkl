'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api, getBackendBaseUrl } from '@/lib/api';
import { useToast } from '@/lib/toastContext';
import {
  BookOpen,
  Search,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Clock,
  User,
  Calendar,
  MessageSquare,
  FileText,
  X,
  Loader2,
  Building2,
  ExternalLink,
  ClipboardList,
  Camera,
} from 'lucide-react';

export default function IndustriJurnalPage() {
  const { showToast } = useToast();
  const [journals, setJournals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Review Modal State
  const [selectedJournal, setSelectedJournal] = useState<any>(null);
  const [reviewStatus, setReviewStatus] = useState<'DISETUJUI' | 'PERLU_REVISI'>('DISETUJUI');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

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
    const handleNewNotif = () => {
      loadJournals();
    };
    window.addEventListener('pantau_new_notification', handleNewNotif);
    return () => window.removeEventListener('pantau_new_notification', handleNewNotif);
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadJournals();
  };

  const handleOpenReview = (j: any) => {
    setSelectedJournal(j);
    setReviewStatus('DISETUJUI');
    setReviewComment('');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJournal) return;
    setSubmittingReview(true);

    const res = await api.patch(`/journals/${selectedJournal.id}/review`, {
      status: reviewStatus,
      comment: reviewComment,
    });

    if (res.success) {
      showToast(
        'success',
        reviewStatus === 'DISETUJUI'
          ? 'Jurnal kegiatan harian siswa berhasil divalidasi & disetujui!'
          : 'Catatan revisi jurnal berhasil dikirimkan ke siswa.',
        3500,
        'Review Logbook Berhasil'
      );
      setSelectedJournal(null);
      loadJournals();
    } else {
      showToast('error', res.message || 'Gagal memproses review jurnal.', 4000, 'Gagal Menyimpan');
    }
    setSubmittingReview(false);
  };

  const totalCount = journals.length;
  const pendingCount = journals.filter(
    (j) => (j.mentorStatus || j.status) === 'MENUNGGU_REVIEW'
  ).length;
  const approvedCount = journals.filter(
    (j) => (j.mentorStatus || j.status) === 'DISETUJUI'
  ).length;
  const revisionCount = journals.filter(
    (j) => (j.mentorStatus || j.status) === 'PERLU_REVISI'
  ).length;

  return (
    <DashboardLayout allowedRoles={['COMPANY_SUPERVISOR', 'ADMIN_PKL', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Review Logbook Siswa
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1.5 rounded-xl bg-teal-50 border border-teal-200/80 text-[#00695C] text-xs font-bold flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Hari Ini: {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Jurnal</span>
              <BookOpen className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{totalCount}</div>
            <p className="text-[10px] text-slate-400 mt-0.5">Total jurnal</p>
          </div>

          <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Menunggu Review</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-amber-800 font-mono">{pendingCount}</div>
            <p className="text-[10px] text-amber-600 mt-0.5 font-semibold">Perlu review</p>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Telah Disetujui</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-emerald-800 font-mono">{approvedCount}</div>
            <p className="text-[10px] text-emerald-600 mt-0.5 font-semibold">Telah disetujui</p>
          </div>

          <div className="bg-rose-50/70 border border-rose-200/80 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">Perlu Revisi</span>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </div>
            <div className="text-2xl font-black text-rose-800 font-mono">{revisionCount}</div>
            <p className="text-[10px] text-rose-600 mt-0.5 font-semibold">Perlu perbaikan</p>
          </div>
        </div>

        {/* Filter & Search Bar matching PantauPKL Theme */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari aktivitas atau nama siswa..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00695C] focus:bg-white transition"
            />
          </form>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <button
              onClick={() => setStatusFilter('')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                statusFilter === ''
                  ? 'bg-[#00695C] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setStatusFilter('MENUNGGU_REVIEW')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                statusFilter === 'MENUNGGU_REVIEW'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Menunggu Review
            </button>
            <button
              onClick={() => setStatusFilter('DISETUJUI')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                statusFilter === 'DISETUJUI'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Disetujui
            </button>
            <button
              onClick={() => setStatusFilter('PERLU_REVISI')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                statusFilter === 'PERLU_REVISI'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Perlu Revisi
            </button>
          </div>
        </div>

        {/* Journals Responsive Grid (2-column on desktop matching Guru view) */}
        <div>
          {loading ? (
            <div className="bg-white rounded-3xl p-16 text-center text-slate-400 border border-slate-200 shadow-xs">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-teal-600" />
              <p className="text-xs font-medium text-slate-500">Memuat data logbook siswa magang...</p>
            </div>
          ) : journals.length === 0 ? (
            <div className="bg-white rounded-3xl p-16 text-center text-slate-400 border border-slate-200 shadow-xs">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-800">Tidak ada logbook yang sesuai</p>
              <p className="text-xs text-slate-400 mt-1">Coba gunakan filter atau kata kunci pencarian yang lain.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
              {journals.map((j) => {
                const mentorStat = j.mentorStatus || j.status;
                const teacherStat = j.teacherStatus || j.status;
                return (
                  <div
                    key={j.id}
                    className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-xs hover:shadow-md hover:border-teal-200 transition flex flex-col justify-between"
                  >
                    <div>
                      {/* Card Header */}
                      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-teal-800 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                            {j.student?.user?.name ? j.student.user.name.charAt(0) : 'S'}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                              {j.student?.user?.name || 'Siswa'}
                            </h3>
                            <p className="text-[11px] text-slate-400 truncate flex items-center gap-1.5 mt-0.5">
                              <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{j.placement?.division ? `Divisi ${j.placement.division}` : 'Siswa Magang'}</span>
                              <span>•</span>
                              <span>{new Date(j.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                            </p>
                          </div>
                        </div>

                        {/* Approval Badges (DUDI first, then Guru) */}
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              mentorStat === 'DISETUJUI'
                                ? 'bg-emerald-100 text-emerald-800'
                                : mentorStat === 'PERLU_REVISI'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            DUDI: {mentorStat === 'MENUNGGU_REVIEW' ? 'Pending' : mentorStat}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                              teacherStat === 'DISETUJUI'
                                ? 'bg-slate-100 text-emerald-700'
                                : teacherStat === 'PERLU_REVISI'
                                ? 'bg-slate-100 text-rose-700'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            Guru: {teacherStat === 'MENUNGGU_REVIEW' ? 'Pending' : teacherStat}
                          </span>
                        </div>
                      </div>

                      {/* Content Body with 4 Structured Blocks (No Emojis, Clean Human-Made UI) */}
                      <div className="space-y-3 text-xs mt-3">
                        {/* 1. Judul Aktivitas / Tugas */}
                        <div>
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-teal-800 uppercase tracking-wider mb-1">
                            <FileText className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                            <span>Aktivitas / Tugas:</span>
                          </div>
                          <h4 className="font-black text-slate-900 text-sm leading-snug">
                            {j.activityTitle}
                          </h4>
                        </div>

                        {/* 2. Pekerjaan yang Dilakukan */}
                        <div>
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                            <ClipboardList className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>Pekerjaan yang Dilakukan:</span>
                          </div>
                          <div className="p-3 bg-slate-50/90 rounded-2xl border border-slate-100 text-slate-700 leading-relaxed whitespace-pre-line text-xs">
                            {j.activityDesc}
                          </div>
                        </div>

                        {/* 3. Kendala & Masalah (jika ada) */}
                        {j.obstacles && (
                          <div className="p-3 bg-rose-50/70 border border-rose-100/90 rounded-2xl text-xs text-rose-950">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-700 uppercase tracking-wider mb-1">
                              <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              <span>Kendala & Masalah yang Dihadapi:</span>
                            </div>
                            <p className="font-medium leading-relaxed whitespace-pre-line text-xs">
                              {j.obstacles}
                            </p>
                          </div>
                        )}

                        {/* 4. Solusi & Hasil Kerja (jika ada) */}
                        {j.results && (
                          <div className="p-3 bg-emerald-50/70 border border-emerald-100/90 rounded-2xl text-xs text-emerald-950">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 uppercase tracking-wider mb-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>Solusi & Hasil Kerja:</span>
                            </div>
                            <p className="font-medium leading-relaxed whitespace-pre-line text-xs">
                              {j.results}
                            </p>
                          </div>
                        )}

                        {/* 5. Bukti Dokumentasi Fisik / Foto */}
                        {j.attachments && j.attachments.length > 0 && (
                          <div className="pt-2">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                              <Camera className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>Dokumentasi Kegiatan ({j.attachments.length} Berkas):</span>
                            </div>
                            <div className="flex gap-2 overflow-x-auto pb-1">
                              {j.attachments.map((att: any) => (
                                <a
                                  key={att.id}
                                  href={`${getBackendBaseUrl()}${att.filePath}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="border border-slate-200 rounded-xl overflow-hidden shrink-0 hover:opacity-85 transition shadow-2xs"
                                >
                                  <img
                                    src={`${getBackendBaseUrl()}${att.filePath}`}
                                    alt="Lampiran"
                                    className="w-14 h-14 object-cover"
                                  />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 6. Catatan Feedback Terakhir (jika ada) */}
                        {j.comments && j.comments.length > 0 && (
                          <div className="pt-2 border-t border-slate-100 space-y-1">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>Catatan Feedback Terakhir:</span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-slate-50 text-[11px] border border-slate-100 text-slate-700">
                              <b className="text-slate-800">{j.comments[j.comments.length - 1].user?.name}:</b>{' '}
                              <span className="text-slate-600">{j.comments[j.comments.length - 1].comment}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Actions - Focused Single Button (Option 1) */}
                    <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-end">
                      <button
                        onClick={() => handleOpenReview(j)}
                        className="px-5 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-sm flex items-center gap-1.5"
                      >
                        Beri Review Logbook &rarr;
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Review Logbook */}
        {selectedJournal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-black text-slate-900 text-base">Verifikasi Logbook Siswa Magang</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Siswa: <b className="text-slate-800">{selectedJournal.student?.user?.name || 'Siswa'}</b> • {selectedJournal.placement?.division ? `Divisi ${selectedJournal.placement.division}` : 'Magang DUDI'}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedJournal(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs">
                <p className="font-bold text-slate-900">{selectedJournal.activityTitle}</p>
                <p className="text-slate-600 mt-1 line-clamp-3 leading-relaxed">{selectedJournal.activityDesc}</p>
              </div>

              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Keputusan Validasi Mentor DUDI
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setReviewStatus('DISETUJUI')}
                      className={`py-3 px-3.5 rounded-2xl text-xs font-bold border transition flex items-center justify-center gap-2 cursor-pointer ${
                        reviewStatus === 'DISETUJUI'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-xs'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Setujui Logbook
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewStatus('PERLU_REVISI')}
                      className={`py-3 px-3.5 rounded-2xl text-xs font-bold border transition flex items-center justify-center gap-2 cursor-pointer ${
                        reviewStatus === 'PERLU_REVISI'
                          ? 'bg-rose-50 border-rose-500 text-rose-800 shadow-xs'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4 text-rose-600" /> Minta Revisi
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Catatan Masukan Mentor Industri
                  </label>
                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Tuliskan catatan kerja / masukan industri kepada siswa magang..."
                    className="w-full p-3.5 text-xs border border-slate-200 rounded-2xl text-slate-800 leading-relaxed focus:outline-none focus:border-[#00695C]"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedJournal(null)}
                    className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2.5 text-xs font-bold bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl transition flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {submittingReview && <Loader2 className="w-4 h-4 animate-spin" />}
                    Simpan Hasil Review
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
