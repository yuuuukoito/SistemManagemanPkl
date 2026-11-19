'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api, getBackendBaseUrl } from '@/lib/api';
import { compressImageClient } from '@/lib/imageCompressor';
import { ToastNotification } from '@/components/common/ToastNotification';
import {
  Plus,
  Edit,
  Trash2,
  Image as ImageIcon,
  MessageSquare,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  Upload,
  Calendar,
  Filter,
  BookOpen,
  Search,
  Eye,
  AlertTriangle,
  FileText,
} from 'lucide-react';

interface JournalAttachment {
  id: number;
  filePath: string;
  fileName?: string;
  fileType?: string;
  caption?: string;
}

interface JournalComment {
  id: number;
  comment: string;
  createdAt: string;
  user?: {
    name: string;
    role: string;
    avatar?: string;
  };
}

interface JournalItem {
  id: number;
  date: string;
  startTime?: string;
  endTime?: string;
  activityTitle: string;
  activityDesc: string;
  obstacles?: string;
  results?: string;
  status: 'DRAFT' | 'MENUNGGU_REVIEW' | 'MENUNGGU' | 'DISETUJUI' | 'PERLU_REVISI';
  teacherStatus?: string;
  mentorStatus?: string;
  attachments?: JournalAttachment[];
  comments?: JournalComment[];
  hours?: string;
  mentorComment?: string;
  photos?: string[];
}

export default function SiswaJurnalPage() {
  const [journals, setJournals] = useState<JournalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [filterTab, setFilterTab] = useState<'all' | 'approved' | 'pending' | 'revision' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Detail Modal State
  const [selectedJournal, setSelectedJournal] = useState<JournalItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Delete Confirmation Modal State
  const [journalToDelete, setJournalToDelete] = useState<JournalItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Form State
  const todayStr = new Date().toISOString().split('T')[0];
  const [formDate, setFormDate] = useState(todayStr);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('16:00');
  const [activityTitle, setActivityTitle] = useState('');
  const [activityDesc, setActivityDesc] = useState('');
  const [obstacles, setObstacles] = useState('');
  const [solutions, setSolutions] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [existingAttachments, setExistingAttachments] = useState<JournalAttachment[]>([]);
  const [deletingAttachmentId, setDeletingAttachmentId] = useState<number | null>(null);

  const calculateHours = (start?: string, end?: string) => {
    if (!start || !end) return '8.0 Jam';
    const [sH, sM] = start.split(':').map(Number);
    const [eH, eM] = end.split(':').map(Number);
    if (isNaN(sH) || isNaN(eH)) return '8.0 Jam';
    const diffMinutes = eH * 60 + (eM || 0) - (sH * 60 + (sM || 0));
    if (diffMinutes <= 0) return '8.0 Jam';
    const hours = (diffMinutes / 60).toFixed(1);
    return `${hours} Jam`;
  };

  const formatDateIndo = (dateStr: string) => {
    if (!dateStr) return '-';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const loadJournals = async () => {
    setLoading(true);
    try {
      const res = await api.get('/journals');
      if (res.success && Array.isArray(res.data)) {
        setJournals(res.data);
      } else {
        setMessage({
          type: 'error',
          text: res.message || 'Gagal memuat jurnal harian dari server.',
        });
      }
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || 'Koneksi ke backend bermasalah saat memuat jurnal.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJournals();
  }, []);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedId(null);
    setFormDate(new Date().toISOString().split('T')[0]);
    setStartTime('08:00');
    setEndTime('16:00');
    setActivityTitle('');
    setActivityDesc('');
    setObstacles('');
    setSolutions('');
    setSelectedFiles([]);
    setExistingAttachments([]);
    setShowModal(true);
  };

  const handleOpenEdit = (journal: JournalItem) => {
    setIsEditing(true);
    setSelectedId(journal.id);
    setFormDate(journal.date ? journal.date.split('T')[0] : todayStr);
    setStartTime(journal.startTime || '08:00');
    setEndTime(journal.endTime || '16:00');
    setActivityTitle(journal.activityTitle || '');
    setActivityDesc(journal.activityDesc || '');
    setObstacles(journal.obstacles || '');
    setSolutions(journal.results || '');
    setExistingAttachments(journal.attachments || []);
    setSelectedFiles([]);
    setShowModal(true);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const rawFiles = Array.from(e.target.files);
      const totalAllowed = 5 - (existingAttachments.length + selectedFiles.length);
      if (totalAllowed <= 0) {
        setMessage({ type: 'error', text: 'Maksimal lampiran adalah 5 file.' });
        return;
      }
      const filesToProcess = rawFiles.slice(0, totalAllowed);
      const compressedFiles = await Promise.all(filesToProcess.map((f) => compressImageClient(f)));
      setSelectedFiles((prev) => [...prev, ...compressedFiles]);
    }
  };

  const handleRemoveSelectedFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDeleteExistingAttachment = async (attachmentId: number) => {
    if (!confirm('Hapus lampiran ini?')) return;
    setDeletingAttachmentId(attachmentId);
    try {
      const res = await api.delete(`/journals/attachments/${attachmentId}`);
      if (res.success) {
        setExistingAttachments((prev) => prev.filter((att) => att.id !== attachmentId));
        setMessage({ type: 'success', text: 'Lampiran berhasil dihapus.' });
      } else {
        setMessage({ type: 'error', text: res.message || 'Gagal menghapus lampiran.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Terjadi kesalahan saat menghapus lampiran.' });
    } finally {
      setDeletingAttachmentId(null);
    }
  };

  const handleSubmit = async (isDraft = false) => {
    if (!activityTitle.trim()) {
      setMessage({ type: 'error', text: 'Judul aktivitas kegiatan wajib diisi.' });
      return;
    }
    if (!activityDesc.trim()) {
      setMessage({ type: 'error', text: 'Deskripsi pekerjaan yang dilakukan wajib diisi.' });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      const payload = new FormData();
      payload.append('date', formDate);
      payload.append('startTime', startTime);
      payload.append('endTime', endTime);
      payload.append('activityTitle', activityTitle.trim());
      payload.append('activityDesc', activityDesc.trim());
      payload.append('obstacles', obstacles.trim());
      payload.append('results', solutions.trim());
      payload.append('isDraft', String(isDraft));

      selectedFiles.forEach((f) => payload.append('attachments', f));

      let res;
      if (isEditing && selectedId) {
        res = await api.put(`/journals/${selectedId}`, payload);
      } else {
        res = await api.post('/journals', payload);
      }

      if (res.success) {
        setShowModal(false);
        setMessage({
          type: 'success',
          text: isDraft
            ? 'Jurnal berhasil disimpan sebagai draf!'
            : isEditing
            ? 'Jurnal berhasil diperbarui dan dikirim untuk ditinjau!'
            : 'Jurnal harian berhasil dikirim ke Pembimbing & Mentor DUDI!',
        });
        await loadJournals();
      } else {
        setMessage({
          type: 'error',
          text: res.message || 'Gagal menyimpan jurnal.',
        });
      }
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.message || 'Terjadi kesalahan saat menyimpan jurnal.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!journalToDelete) return;
    setDeleting(true);
    try {
      const res = await api.delete(`/journals/${journalToDelete.id}`);
      if (res.success) {
        setJournalToDelete(null);
        setMessage({ type: 'success', text: 'Jurnal berhasil dihapus.' });
        if (selectedJournal?.id === journalToDelete.id) {
          setShowDetailModal(false);
          setSelectedJournal(null);
        }
        await loadJournals();
      } else {
        setMessage({ type: 'error', text: res.message || 'Gagal menghapus jurnal.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Terjadi kesalahan saat menghapus jurnal.' });
    } finally {
      setDeleting(false);
    }
  };

  // Status Badge Helper
  const renderStatusBadge = (j: JournalItem) => {
    const isApproved = j.status === 'DISETUJUI' || (j.teacherStatus === 'DISETUJUI' && j.mentorStatus === 'DISETUJUI');
    const isRevision = j.status === 'PERLU_REVISI' || j.teacherStatus === 'PERLU_REVISI' || j.mentorStatus === 'PERLU_REVISI';
    const isDraft = j.status === 'DRAFT';

    if (isApproved) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Disetujui
        </span>
      );
    }
    if (isRevision) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-200">
          <AlertCircle className="w-3 h-3 text-rose-600" /> Perlu Revisi
        </span>
      );
    }
    if (isDraft) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-500 shrink-0"></span> Draf
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
        <Clock className="w-3 h-3 text-amber-600" /> Menunggu Review
      </span>
    );
  };

  // Filter Journals
  const filteredJournals = journals.filter((j) => {
    // Tab filter
    if (filterTab === 'approved' && j.status !== 'DISETUJUI') return false;
    if (
      filterTab === 'pending' &&
      j.status !== 'MENUNGGU_REVIEW' &&
      j.status !== 'MENUNGGU'
    )
      return false;
    if (
      filterTab === 'revision' &&
      j.status !== 'PERLU_REVISI' &&
      j.teacherStatus !== 'PERLU_REVISI' &&
      j.mentorStatus !== 'PERLU_REVISI'
    )
      return false;
    if (filterTab === 'draft' && j.status !== 'DRAFT') return false;

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = j.activityTitle.toLowerCase().includes(q);
      const matchDesc = j.activityDesc.toLowerCase().includes(q);
      const matchDate = (j.date || '').toLowerCase().includes(q);
      return matchTitle || matchDesc || matchDate;
    }
    return true;
  });

  const totalCount = journals.length;
  const approvedCount = journals.filter(
    (j) => j.status === 'DISETUJUI' || (j.teacherStatus === 'DISETUJUI' && j.mentorStatus === 'DISETUJUI')
  ).length;
  const pendingCount = journals.filter(
    (j) => j.status === 'MENUNGGU_REVIEW' || j.status === 'MENUNGGU'
  ).length;
  const revisionCount = journals.filter(
    (j) => j.status === 'PERLU_REVISI' || j.teacherStatus === 'PERLU_REVISI' || j.mentorStatus === 'PERLU_REVISI'
  ).length;
  const draftCount = journals.filter((j) => j.status === 'DRAFT').length;

  return (
    <DashboardLayout allowedRoles={['STUDENT', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Logbook PKL
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenAdd}
              className="px-4 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Tulis Logbook
            </button>
          </div>
        </div>

        {/* 4 Stats Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Total Jurnal
            </span>
            <div className="text-2xl font-black text-slate-900 font-mono mt-1">{totalCount}</div>
            <span className="text-[10px] text-slate-400 mt-1 block">Aktivitas terisi</span>
          </div>

          <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-4 shadow-xs">
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
              Disetujui
            </span>
            <div className="text-2xl font-black text-emerald-800 font-mono mt-1">
              {approvedCount}
            </div>
            <span className="text-[10px] text-emerald-600 mt-1 block font-semibold">Tervalidasi</span>
          </div>

          <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 shadow-xs">
            <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">
              Menunggu
            </span>
            <div className="text-2xl font-black text-amber-800 font-mono mt-1">
              {pendingCount}
            </div>
            <span className="text-[10px] text-amber-600 mt-1 block font-semibold">Menunggu review</span>
          </div>

          <div className="bg-rose-50/60 border border-rose-200/80 rounded-2xl p-4 shadow-xs">
            <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider block">
              Perlu Revisi
            </span>
            <div className="text-2xl font-black text-rose-800 font-mono mt-1">
              {revisionCount}
            </div>
            <span className="text-[10px] text-rose-600 mt-1 block font-semibold">Perlu perbaikan</span>
          </div>
        </div>

        {/* Tulis Jurnal Hari Ini Banner (Quick CTA) */}
        <div className="bg-gradient-to-r from-[#00695C] via-[#005a4f] to-[#004D40] text-white p-5 rounded-3xl shadow-md border border-teal-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-white shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">Tulis Jurnal Hari Ini</h2>
              <p className="text-xs text-teal-100 mt-0.5">
                Dokumentasikan kegiatan dan kendala harian PKL.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="py-2.5 px-5 bg-white text-[#00695C] hover:bg-teal-50 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Tulis Logbook
          </button>
        </div>

        {/* Filter Pill Tabs Bar & Search */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs">
            <button
              type="button"
              onClick={() => setFilterTab('all')}
              className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer shrink-0 ${
                filterTab === 'all'
                  ? 'bg-[#00897B] text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              Semua ({totalCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('approved')}
              className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer shrink-0 ${
                filterTab === 'approved'
                  ? 'bg-[#00897B] text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              Disetujui ({approvedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('pending')}
              className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer shrink-0 ${
                filterTab === 'pending'
                  ? 'bg-[#00897B] text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              Menunggu ({pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('revision')}
              className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer shrink-0 ${
                filterTab === 'revision'
                  ? 'bg-[#00897B] text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              Revisi ({revisionCount})
            </button>
            {draftCount > 0 && (
              <button
                type="button"
                onClick={() => setFilterTab('draft')}
                className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer shrink-0 ${
                  filterTab === 'draft'
                    ? 'bg-[#00897B] text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                Draf ({draftCount})
              </button>
            )}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari aktivitas jurnal..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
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

        {/* Logbook Cards 2-Column Responsive Grid on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {loading ? (
            <div className="col-span-full bg-white rounded-3xl p-12 text-center text-slate-400 border border-slate-200">
              <Loader2 className="w-7 h-7 animate-spin mx-auto mb-2 text-teal-600" />
              <p className="font-semibold text-slate-600 text-sm">Memuat data logbook aktivitas...</p>
            </div>
          ) : filteredJournals.length === 0 ? (
            <div className="col-span-full bg-white rounded-3xl p-12 text-center text-slate-400 border border-slate-200">
              <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="font-bold text-slate-700 text-base">Belum ada jurnal dalam kategori ini</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Catat kegiatan PKL harian Anda secara rutin agar dapat direview tepat waktu oleh Guru &amp; Mentor.
              </p>
              <button
                type="button"
                onClick={handleOpenAdd}
                className="mt-4 px-4 py-2 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Tulis Jurnal Baru
              </button>
            </div>
          ) : (
            filteredJournals.map((j) => {
              const hasAttachments = j.attachments && j.attachments.length > 0;
              const hasComments = j.comments && j.comments.length > 0;

              return (
                <div
                  key={j.id}
                  className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs flex flex-col justify-between space-y-3 hover:border-teal-300 hover:shadow-md transition"
                >
                  <div className="space-y-3">
                    {/* Card Header: Date & Status Badge */}
                    <div className="flex items-center justify-between gap-2 text-xs flex-wrap">
                      <span className="font-bold text-slate-700 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-teal-700" />
                        {formatDateIndo(j.date)} • {calculateHours(j.startTime, j.endTime)}
                      </span>

                      {renderStatusBadge(j)}
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h3 className="text-sm font-black text-slate-900 line-clamp-1">{j.activityTitle}</h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed line-clamp-3">
                        {j.activityDesc}
                      </p>
                    </div>

                    {/* Obstacles / Results pill preview if present */}
                    {(j.obstacles || j.results) && (
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-[11px] space-y-1">
                        {j.obstacles && (
                          <p className="text-slate-600 line-clamp-1">
                            <span className="font-bold text-rose-700">Kendala:</span> {j.obstacles}
                          </p>
                        )}
                        {j.results && (
                          <p className="text-slate-600 line-clamp-1">
                            <span className="font-bold text-emerald-700">Solusi:</span> {j.results}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Documentation Photos Preview */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Dokumentasi {hasAttachments ? `(${j.attachments!.length} File)` : '(0 File)'}
                        </span>
                      </div>

                      {hasAttachments ? (
                        <div className="flex items-center gap-2 flex-wrap">
                          {j.attachments!.slice(0, 3).map((att) => {
                            const isImage = att.fileType?.startsWith('image/') || att.filePath.match(/\.(jpg|jpeg|png|webp)$/i);
                            return (
                              <a
                                key={att.id}
                                href={`${getBackendBaseUrl()}${att.filePath}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1.5 rounded-xl bg-teal-50 border border-teal-200/80 text-teal-800 text-[10px] font-bold flex items-center gap-1.5 hover:bg-teal-100 transition truncate max-w-[150px]"
                              >
                                {isImage ? <ImageIcon className="w-3 h-3 text-teal-600 shrink-0" /> : <FileText className="w-3 h-3 text-teal-600 shrink-0" />}
                                <span className="truncate">{att.fileName || 'Lampiran'}</span>
                              </a>
                            );
                          })}
                          {j.attachments!.length > 3 && (
                            <span className="text-[10px] text-slate-400 font-bold">
                              +{j.attachments!.length - 3} lainnya
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400 italic">Tidak ada foto dokumentasi dilampirkan.</p>
                      )}
                    </div>

                    {/* Feedback Note from Teacher/Mentor if present */}
                    {hasComments && (
                      <div className="pt-2 border-t border-slate-100">
                        <div className="p-3 bg-teal-50/60 rounded-2xl border border-teal-100/90 text-xs text-slate-700 space-y-1">
                          <div className="flex items-center gap-1.5 font-bold text-[#00695C]">
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Catatan Review ({j.comments![0].user?.name || 'Pembimbing'}):</span>
                          </div>
                          <p className="italic text-slate-600">"{j.comments![0].comment}"</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom Action Bar: View Detail, Edit, Delete */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedJournal(j);
                        setShowDetailModal(true);
                      }}
                      className="text-xs font-bold text-[#00695C] hover:text-[#004D40] flex items-center gap-1 cursor-pointer py-1 px-2 rounded-lg hover:bg-teal-50 transition"
                    >
                      <Eye className="w-3.5 h-3.5" /> Lihat Detail &rarr;
                    </button>

                    <div className="flex items-center gap-1">
                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(j)}
                        title="Edit Jurnal"
                        className="p-2 rounded-xl text-slate-600 hover:text-teal-700 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 transition cursor-pointer flex items-center gap-1 text-xs font-bold"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={() => setJournalToDelete(j)}
                        title="Hapus Jurnal"
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition cursor-pointer flex items-center gap-1 text-xs font-bold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Hapus</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Tulis & Edit Jurnal Harian */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
            <div className="bg-white rounded-[28px] sm:rounded-[32px] border border-slate-200 shadow-2xl max-w-xl sm:max-w-2xl w-full p-5 sm:p-7 space-y-4 my-6 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-black text-slate-900 text-base sm:text-lg">
                    {isEditing ? 'Edit Jurnal Harian PKL' : 'Tulis Jurnal Harian PKL'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {isEditing ? 'Perbarui laporan aktivitas kegiatan PKL Anda' : 'Laporkan aktivitas kegiatan magang hari ini'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3.5 max-h-[72vh] overflow-y-auto pr-1">
                {/* Tanggal & Jam Kegiatan */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Tanggal Kegiatan <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl text-slate-800 font-semibold focus:outline-none focus:border-teal-600"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Jam Mulai</label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl text-slate-800 font-semibold focus:outline-none focus:border-teal-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Jam Selesai</label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl text-slate-800 font-semibold focus:outline-none focus:border-teal-600"
                    />
                  </div>
                </div>

                {/* Judul Kegiatan */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Judul Aktivitas <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={activityTitle}
                    onChange={(e) => setActivityTitle(e.target.value)}
                    placeholder="contoh: Konfigurasi Broker Mosquitto MQTT & Uji Sensor"
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl text-slate-800 font-bold focus:outline-none focus:border-teal-600"
                    required
                  />
                </div>

                {/* Pekerjaan yang Dilakukan */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-800">
                      Pekerjaan yang Dilakukan <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {activityDesc.length}/800
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={800}
                    value={activityDesc}
                    onChange={(e) => setActivityDesc(e.target.value)}
                    placeholder="Tuliskan rincian tugas, modul, atau pekerjaan yang Anda selesaikan hari ini..."
                    className="w-full p-3 text-xs border border-slate-200 rounded-xl text-slate-800 leading-relaxed focus:outline-none focus:border-teal-600"
                    required
                  />
                </div>

                {/* Kendala yang Dihadapi */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Kendala / Hambatan yang Dihadapi
                  </label>
                  <textarea
                    rows={2}
                    value={obstacles}
                    onChange={(e) => setObstacles(e.target.value)}
                    placeholder="Jelaskan bila ada kendala perangkat, error kode, atau halangan teknis..."
                    className="w-full p-3 text-xs border border-slate-200 rounded-xl text-slate-800 leading-relaxed focus:outline-none focus:border-teal-600"
                  />
                </div>

                {/* Solusi / Hasil Penanganan */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Solusi / Hasil Penanganan
                  </label>
                  <textarea
                    rows={2}
                    value={solutions}
                    onChange={(e) => setSolutions(e.target.value)}
                    placeholder="Langkah penanganan yang telah dilakukan untuk menyelesaikan kendala..."
                    className="w-full p-3 text-xs border border-slate-200 rounded-xl text-slate-800 leading-relaxed focus:outline-none focus:border-teal-600"
                  />
                </div>

                {/* Dokumentasi Kegiatan (Maks. 5 file) */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-800">Dokumentasi Foto / PDF</label>
                    <span className="text-[10px] text-slate-400">
                      {existingAttachments.length + selectedFiles.length}/5 file
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {/* Existing uploaded attachments (in edit mode) */}
                    {existingAttachments.map((att) => (
                      <div
                        key={att.id}
                        className="p-2 rounded-xl border border-teal-200 bg-teal-50/50 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <div className="w-8 h-8 rounded-lg bg-teal-800 text-teal-200 flex items-center justify-center shrink-0">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                          <div className="truncate">
                            <p className="text-[11px] font-bold text-slate-800 truncate">
                              {att.fileName || 'Foto Terunggah'}
                            </p>
                            <span className="text-[9px] text-teal-700 font-semibold">Tersimpan di Server</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={deletingAttachmentId === att.id}
                          onClick={() => handleDeleteExistingAttachment(att.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer disabled:opacity-50"
                          title="Hapus foto"
                        >
                          {deletingAttachmentId === att.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <X className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    ))}

                    {/* Newly selected files */}
                    {selectedFiles.map((file, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <div className="w-8 h-8 rounded-lg bg-slate-800 text-teal-300 flex items-center justify-center shrink-0">
                            <Upload className="w-4 h-4" />
                          </div>
                          <div className="truncate">
                            <p className="text-[11px] font-bold text-slate-800 truncate">{file.name}</p>
                            <p className="text-[9px] text-slate-400">
                              {(file.size / (1024 * 1024)).toFixed(2)} MB (Akan Diunggah)
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveSelectedFile(idx)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Batal pilih"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}

                    {/* Add File button box */}
                    {existingAttachments.length + selectedFiles.length < 5 && (
                      <label className="p-3 rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/40 hover:bg-teal-50 flex flex-col items-center justify-center text-center cursor-pointer transition min-h-[64px]">
                        <Upload className="w-4 h-4 text-[#00897B] mb-0.5" />
                        <span className="text-[11px] font-bold text-[#00695C] leading-none">+ Tambah File</span>
                        <span className="text-[9px] text-slate-400 mt-1">Foto JPG, PNG atau PDF (Maks. 5MB)</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,application/pdf"
                          multiple
                          className="hidden"
                          onChange={handleFileSelect}
                        />
                      </label>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSubmit(false)}
                    className="w-full py-3 px-4 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50 active:scale-98"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {isEditing ? 'Simpan Perubahan & Kirim' : 'Simpan dan Kirim ke Pembimbing'}
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSubmit(true)}
                    className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition text-center cursor-pointer disabled:opacity-50"
                  >
                    Simpan sebagai Draf (Belum Dikirim)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Detail Jurnal */}
        {showDetailModal && selectedJournal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
            <div className="bg-white rounded-[28px] sm:rounded-[32px] border border-slate-200 shadow-2xl max-w-xl sm:max-w-2xl w-full p-5 sm:p-7 space-y-4 my-6 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Detail Logbook Siswa
                  </span>
                  <h3 className="font-black text-slate-900 text-base sm:text-lg">
                    {selectedJournal.activityTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDetailModal(false)}
                  className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 text-xs">
                {/* Metadata Row */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 block">Tanggal</span>
                    <span className="font-bold text-slate-800">{formatDateIndo(selectedJournal.date)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 block">Jam Kerja</span>
                    <span className="font-bold text-slate-800">
                      {selectedJournal.startTime || '08:00'} - {selectedJournal.endTime || '16:00'} ({calculateHours(selectedJournal.startTime, selectedJournal.endTime)})
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 block">Status Review</span>
                    {renderStatusBadge(selectedJournal)}
                  </div>
                </div>

                {/* Deskripsi Kegiatan */}
                <div>
                  <h4 className="font-bold text-slate-800 text-xs mb-1.5 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-teal-700" />
                    Pekerjaan yang Dilakukan
                  </h4>
                  <div className="p-3.5 bg-white border border-slate-200 rounded-2xl text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {selectedJournal.activityDesc}
                  </div>
                </div>

                {/* Kendala & Solusi */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 bg-rose-50/50 border border-rose-200/80 rounded-2xl space-y-1">
                    <h5 className="font-bold text-rose-800 text-xs">Kendala yang Dihadapi:</h5>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {selectedJournal.obstacles || 'Tidak ada kendala yang dicatat.'}
                    </p>
                  </div>
                  <div className="p-3.5 bg-emerald-50/50 border border-emerald-200/80 rounded-2xl space-y-1">
                    <h5 className="font-bold text-emerald-800 text-xs">Solusi &amp; Hasil Penanganan:</h5>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {selectedJournal.results || 'Tidak ada catatan solusi khusus.'}
                    </p>
                  </div>
                </div>

                {/* Lampiran Foto */}
                <div>
                  <h4 className="font-bold text-slate-800 text-xs mb-1.5 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-teal-700" />
                    Dokumentasi Kegiatan ({selectedJournal.attachments?.length || 0})
                  </h4>

                  {selectedJournal.attachments && selectedJournal.attachments.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {selectedJournal.attachments.map((att) => {
                        const isImage = att.fileType?.startsWith('image/') || att.filePath.match(/\.(jpg|jpeg|png|webp)$/i);
                        return (
                          <a
                            key={att.id}
                            href={`${getBackendBaseUrl()}${att.filePath}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group block border border-slate-200 rounded-xl overflow-hidden bg-slate-50 hover:border-teal-400 transition"
                          >
                            {isImage ? (
                              <div className="h-28 bg-slate-100 flex items-center justify-center overflow-hidden">
                                <img
                                  src={`${getBackendBaseUrl()}${att.filePath}`}
                                  alt={att.fileName || 'Dokumentasi'}
                                  className="w-full h-full object-cover group-hover:scale-105 transition"
                                />
                              </div>
                            ) : (
                              <div className="h-28 bg-teal-900/10 flex flex-col items-center justify-center p-2 text-teal-800">
                                <FileText className="w-8 h-8 mb-1" />
                                <span className="text-[10px] font-bold text-center truncate w-full">
                                  {att.fileName || 'Unduh Dokumen'}
                                </span>
                              </div>
                            )}
                            <div className="p-1.5 bg-white text-[10px] font-bold text-slate-700 truncate border-t border-slate-100 flex items-center justify-between">
                              <span className="truncate">{att.fileName || 'Lampiran'}</span>
                              <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-slate-400 italic text-xs">Tidak ada lampiran foto dokumentasi.</p>
                  )}
                </div>

                {/* Catatan Komentar Review Pembimbing */}
                {selectedJournal.comments && selectedJournal.comments.length > 0 && (
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs mb-1.5 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-teal-700" />
                      Catatan Pembimbing / Mentor
                    </h4>
                    <div className="space-y-2">
                      {selectedJournal.comments.map((c) => (
                        <div key={c.id} className="p-3 bg-teal-50 border border-teal-200/80 rounded-2xl text-xs">
                          <div className="flex items-center justify-between text-[10px] text-teal-900 font-bold mb-1">
                            <span>{c.user?.name || 'Pembimbing'} ({c.user?.role || 'GURU'})</span>
                            <span className="text-slate-400 font-normal">
                              {new Date(c.createdAt).toLocaleDateString('id-ID')}
                            </span>
                          </div>
                          <p className="text-slate-700 italic">"{c.comment}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowDetailModal(false);
                    handleOpenEdit(selectedJournal);
                  }}
                  className="px-4 py-2 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit className="w-3.5 h-3.5" /> Edit Jurnal Ini
                </button>
                <button
                  type="button"
                  onClick={() => setShowDetailModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Konfirmasi Hapus Jurnal */}
        {journalToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center gap-3 text-rose-600">
                <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-base">Hapus Jurnal Aktivitas?</h3>
                  <p className="text-[11px] text-slate-500">Tindakan ini tidak dapat dibatalkan</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Apakah Anda yakin ingin menghapus jurnal kegiatan{' '}
                <span className="font-bold text-slate-800">"{journalToDelete.activityTitle}"</span>{' '}
                pada tanggal {formatDateIndo(journalToDelete.date)}? Seluruh data lampiran kegiatan juga akan dihapus.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setJournalToDelete(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Ya, Hapus Jurnal
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
