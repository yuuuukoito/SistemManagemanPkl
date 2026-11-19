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
  Clock,
  User,
  Calendar,
  MessageSquare,
  FileText,
  X,
  Loader2,
  Building2,
  Paperclip,
} from 'lucide-react';

export default function IndustriJurnalPage() {
  const { showToast } = useToast();
  const [journals, setJournals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Detail & Review Modal
  const [selectedJournal, setSelectedJournal] = useState<any>(null);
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
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadJournals();
  };

  const handleOpenDetail = (j: any) => {
    setSelectedJournal(j);
    setReviewComment('');
  };

  const handleReviewSubmit = async (statusVal: 'DISETUJUI' | 'PERLU_REVISI') => {
    if (!selectedJournal) return;
    setSubmittingReview(true);

    const res = await api.patch(`/journals/${selectedJournal.id}/review`, {
      status: statusVal,
      comment: reviewComment,
    });

    if (res.success) {
      showToast(
        'success',
        statusVal === 'DISETUJUI'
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

  return (
    <DashboardLayout allowedRoles={['COMPANY_SUPERVISOR', 'ADMIN_PKL', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Logbook Siswa
          </h1>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari aktivitas atau nama siswa..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition"
            />
          </form>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <button
              onClick={() => setStatusFilter('')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                statusFilter === '' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setStatusFilter('MENUNGGU_REVIEW')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                statusFilter === 'MENUNGGU_REVIEW' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Menunggu Review
            </button>
            <button
              onClick={() => setStatusFilter('DISETUJUI')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                statusFilter === 'DISETUJUI' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Disetujui
            </button>
            <button
              onClick={() => setStatusFilter('PERLU_REVISI')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                statusFilter === 'PERLU_REVISI' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Perlu Revisi
            </button>
          </div>
        </div>

        {/* Journals List */}
        <div className="space-y-4">
          {loading ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
              Memuat jurnal harian siswa...
            </div>
          ) : journals.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs">
              Belum ada data jurnal harian dari siswa PKL.
            </div>
          ) : (
            journals.map((j) => {
              const mentorStat = j.mentorStatus || j.status;
              const teacherStat = j.teacherStatus || j.status;
              return (
                <div
                  key={j.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-indigo-200 transition space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs shrink-0">
                        {j.student.user.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm">{j.student.user.name}</h3>
                        <p className="text-[11px] text-slate-400">
                          {j.student.className} • {new Date(j.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        mentorStat === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                        mentorStat === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        Mentor: {mentorStat}
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        teacherStat === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                        teacherStat === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        Guru: {teacherStat}
                      </span>
                      <button
                        onClick={() => handleOpenDetail(j)}
                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition cursor-pointer"
                      >
                        Validasi Mentor &rarr;
                      </button>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-800 text-xs">{j.activityTitle}</h4>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{j.activityDesc}</p>
                  </div>

                  {j.attachments && j.attachments.length > 0 && (
                    <div className="flex items-center gap-2 text-[11px] text-indigo-600 font-medium pt-1">
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>{j.attachments.length} Lampiran Foto / File Dokumentasi</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Modal Detail & Validasi */}
        {selectedJournal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Detail & Review Jurnal PKL</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Siswa: <b>{selectedJournal.student.user.name}</b> ({selectedJournal.student.className})
                  </p>
                </div>
                <button onClick={() => setSelectedJournal(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px]">Tanggal Kegiatan</span>
                    <span className="font-bold text-slate-800">
                      {new Date(selectedJournal.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block text-[11px]">Jam Kerja</span>
                    <span className="font-bold text-slate-800">
                      {selectedJournal.startTime || '08:00'} - {selectedJournal.endTime || '16:00'}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-slate-800 text-sm">{selectedJournal.activityTitle}</h4>
                  <div className="mt-2 p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-700 whitespace-pre-line leading-relaxed">
                    {selectedJournal.activityDesc}
                  </div>
                </div>

                {selectedJournal.results && (
                  <div>
                    <h5 className="font-bold text-emerald-700 text-xs">Hasil / Pencapaian Kerja:</h5>
                    <p className="text-slate-600 mt-0.5 bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100">
                      {selectedJournal.results}
                    </p>
                  </div>
                )}

                {selectedJournal.obstacles && (
                  <div>
                    <h5 className="font-bold text-amber-700 text-xs">Kendala & Problem Solving:</h5>
                    <p className="text-slate-600 mt-0.5 bg-amber-50/50 p-2.5 rounded-xl border border-amber-100">
                      {selectedJournal.obstacles}
                    </p>
                  </div>
                )}

                {/* Attachments */}
                {selectedJournal.attachments && selectedJournal.attachments.length > 0 && (
                  <div>
                    <h5 className="font-bold text-slate-800 text-xs mb-2">Lampiran Dokumentasi Foto:</h5>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {selectedJournal.attachments.map((att: any) => (
                        <a
                          key={att.id}
                          href={`${getBackendBaseUrl()}${att.filePath}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block rounded-xl overflow-hidden border border-slate-200 bg-slate-100 hover:opacity-90 transition group"
                        >
                          <img
                            src={`${getBackendBaseUrl()}${att.filePath}`}
                            alt={att.fileName}
                            className="w-full h-24 object-cover"
                          />
                          <span className="p-1 text-[10px] text-slate-500 truncate block text-center">
                            {att.fileName}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Review Form */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <h4 className="font-bold text-slate-800 text-xs">Catatan & Validasi Pembimbing DUDI</h4>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    placeholder="Berikan masukan atau catatan untuk siswa magang..."
                  />

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      disabled={submittingReview}
                      onClick={() => handleReviewSubmit('PERLU_REVISI')}
                      className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" /> Minta Revisi
                    </button>
                    <button
                      type="button"
                      disabled={submittingReview}
                      onClick={() => handleReviewSubmit('DISETUJUI')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      {submittingReview ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />} Setujui & Validasi Jurnal
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
