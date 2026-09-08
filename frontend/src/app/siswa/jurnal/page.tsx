'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api, getBackendBaseUrl } from '@/lib/api';
import {
  Plus,
  Edit,
  Trash2,
  Image as ImageIcon,
  MessageSquare,
  Send,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Paperclip,
} from 'lucide-react';

export default function SiswaJurnalPage() {
  const [journals, setJournals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    startTime: '08:00',
    endTime: '17:00',
    activityTitle: '',
    activityDesc: '',
    results: '',
    obstacles: '',
    isDraft: false,
  });

  // Multi-file selection state for upload
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [existingAttachments, setExistingAttachments] = useState<any[]>([]);
  const [deletingAttId, setDeletingAttId] = useState<number | null>(null);

  // Comment state
  const [activeCommentJournalId, setActiveCommentJournalId] = useState<number | null>(null);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const loadJournals = async () => {
    setLoading(true);
    const res = await api.get('/journals');
    if (res.success && res.data) {
      setJournals(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadJournals();
  }, []);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedId(null);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      startTime: '08:00',
      endTime: '17:00',
      activityTitle: '',
      activityDesc: '',
      results: '',
      obstacles: '',
      isDraft: false,
    });
    setSelectedFiles([]);
    setExistingAttachments([]);
    setShowModal(true);
  };

  const handleOpenEdit = (j: any) => {
    setIsEditing(true);
    setSelectedId(j.id);
    setFormData({
      date: j.date ? j.date.split('T')[0] : '',
      startTime: j.startTime || '08:00',
      endTime: j.endTime || '17:00',
      activityTitle: j.activityTitle,
      activityDesc: j.activityDesc,
      results: j.results || '',
      obstacles: j.obstacles || '',
      isDraft: j.status === 'DRAFT',
    });
    setSelectedFiles([]);
    setExistingAttachments(j.attachments || []);
    setShowModal(true);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setSelectedFiles((prev) => {
        const combined = [...prev, ...newFiles];
        if (combined.length > 5) {
          alert('Maksimal 5 foto/file lampiran baru yang dapat diunggah.');
        }
        return combined.slice(0, 5);
      });
      // Reset input value so same file can be re-selected if removed
      e.target.value = '';
    }
  };

  const handleRemoveSelectedFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDeleteAttachment = async (attachmentId: number) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus foto lampiran ini?')) return;

    setDeletingAttId(attachmentId);
    const res = await api.delete(`/journals/attachments/${attachmentId}`);
    if (res.success) {
      setExistingAttachments((prev) => prev.filter((att) => att.id !== attachmentId));
      loadJournals();
      setMessage({ type: 'success', text: 'Foto lampiran berhasil dihapus.' });
    } else {
      alert(res.message || 'Gagal menghapus lampiran.');
    }
    setDeletingAttId(null);
  };

  const handleDeleteJournal = async (journalId: number) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus seluruh jurnal harian ini beserta foto lampirannya?')) return;

    const res = await api.delete(`/journals/${journalId}`);
    if (res.success) {
      loadJournals();
      setMessage({ type: 'success', text: 'Jurnal harian berhasil dihapus.' });
    } else {
      setMessage({ type: 'error', text: res.message || 'Gagal menghapus jurnal.' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    const payload = new FormData();
    payload.append('date', formData.date);
    payload.append('startTime', formData.startTime);
    payload.append('endTime', formData.endTime);
    payload.append('activityTitle', formData.activityTitle);
    payload.append('activityDesc', formData.activityDesc);
    payload.append('results', formData.results);
    payload.append('obstacles', formData.obstacles);
    payload.append('isDraft', String(formData.isDraft));

    // Append multiple files
    selectedFiles.forEach((file) => {
      payload.append('attachments', file);
    });

    let res;
    if (isEditing && selectedId) {
      res = await api.put(`/journals/${selectedId}`, payload);
    } else {
      res = await api.post('/journals', payload);
    }

    if (res.success) {
      setShowModal(false);
      setMessage({ type: 'success', text: res.message || 'Jurnal berhasil disimpan!' });
      loadJournals();
    } else {
      setMessage({ type: 'error', text: res.message || 'Gagal menyimpan jurnal.' });
    }
    setSubmitting(false);
  };

  const handleAddComment = async (journalId: number) => {
    if (!commentText.trim()) return;
    setSubmittingComment(true);

    const res = await api.post(`/journals/${journalId}/comments`, { comment: commentText });
    if (res.success) {
      setCommentText('');
      loadJournals();
    }
    setSubmittingComment(false);
  };

  return (
    <DashboardLayout allowedRoles={['STUDENT']}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Jurnal Kegiatan Harian PKL</h1>
            <p className="text-xs text-slate-500 mt-1">
              Catat aktivitas pekerjaan, jam kerja, kendala yang dihadapi, dan lampirkan foto dokumentasi kegiatan (dukungan multi-file).
            </p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> + Tulis Jurnal Baru
          </button>
        </div>

        {message && (
          <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between gap-2 ${
            message.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}>
            <div className="flex items-center gap-2">
              {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
              {message.text}
            </div>
            <button onClick={() => setMessage(null)} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Journals Timeline / Cards */}
        <div className="space-y-5">
          {loading ? (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
              Memuat daftar jurnal harian...
            </div>
          ) : journals.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200">
              Belum ada jurnal yang ditulis. Klik tombol <b>+ Tulis Jurnal Baru</b> di atas untuk memulai.
            </div>
          ) : (
            journals.map((j) => (
              <div key={j.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-slate-300 transition">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="px-3 py-1 rounded-xl bg-slate-100 font-bold text-xs text-slate-700 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {new Date(j.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                    <span className="text-xs text-slate-400 font-mono">
                      {j.startTime || '08:00'} - {j.endTime || '17:00'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      (j.teacherStatus || j.status) === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                      (j.teacherStatus || j.status) === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' :
                      j.status === 'DRAFT' ? 'bg-slate-100 text-slate-700' : 'bg-amber-100 text-amber-800'
                    }`}>
                      Guru: {j.teacherStatus || j.status}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      (j.mentorStatus || j.status) === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-800' :
                      (j.mentorStatus || j.status) === 'PERLU_REVISI' ? 'bg-rose-100 text-rose-800' :
                      j.status === 'DRAFT' ? 'bg-slate-100 text-slate-700' : 'bg-amber-100 text-amber-800'
                    }`}>
                      Mentor: {j.mentorStatus || j.status}
                    </span>

                    {j.status !== 'DISETUJUI' && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(j)}
                          title="Edit Jurnal"
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteJournal(j.id)}
                          title="Hapus Jurnal"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <h3 className="text-base font-bold text-slate-900">{j.activityTitle}</h3>

                  <div>
                    <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Aktivitas yang Dikerjakan:</h4>
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed whitespace-pre-line">{j.activityDesc}</p>
                  </div>

                  {j.results && (
                    <div>
                      <h4 className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Hasil yang Dicapai:</h4>
                      <p className="text-xs text-slate-700 mt-1">{j.results}</p>
                    </div>
                  )}

                  {j.obstacles && (
                    <div>
                      <h4 className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">Kendala & Solusi:</h4>
                      <p className="text-xs text-slate-700 mt-1">{j.obstacles}</p>
                    </div>
                  )}

                  {/* Attachments / Photos List */}
                  {j.attachments && j.attachments.length > 0 && (
                    <div className="pt-2">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          Foto Dokumentasi Kegiatan ({j.attachments.length} file):
                        </h4>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {j.attachments.map((att: any) => (
                          <div key={att.id} className="relative group rounded-xl overflow-hidden border border-slate-200">
                            <a
                              href={`${getBackendBaseUrl()}${att.filePath}`}
                              target="_blank"
                              rel="noreferrer"
                              className="block"
                            >
                              <img
                                src={`${getBackendBaseUrl()}${att.filePath}`}
                                alt={att.fileName || 'Dokumentasi'}
                                className="w-24 h-24 object-cover group-hover:scale-105 transition"
                              />
                            </a>
                            {j.status !== 'DISETUJUI' && (
                              <button
                                type="button"
                                onClick={() => handleDeleteAttachment(att.id)}
                                disabled={deletingAttId === att.id}
                                title="Hapus foto lampiran ini"
                                className="absolute top-1.5 right-1.5 p-1 bg-rose-600 hover:bg-rose-700 text-white rounded-full shadow-md opacity-90 hover:opacity-100 transition cursor-pointer"
                              >
                                {deletingAttId === att.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3 h-3" />
                                )}
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Comment Thread */}
                <div className="mt-6 pt-4 border-t border-slate-100 bg-slate-50/50 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquare className="w-4 h-4 text-indigo-600" />
                    <h4 className="text-xs font-bold text-slate-800">
                      Diskusi & Catatan Pembimbing ({j.comments?.length || 0})
                    </h4>
                  </div>

                  <div className="space-y-2 mb-3">
                    {j.comments && j.comments.length > 0 ? (
                      j.comments.map((c: any) => (
                        <div key={c.id} className="p-3 bg-white rounded-xl border border-slate-100 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800">{c.user.name} ({c.user.role})</span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(c.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-slate-600 mt-1">{c.comment}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-[11px] text-slate-400 italic">Belum ada komentar dari pembimbing.</p>
                    )}
                  </div>

                  {/* Add reply */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Balas atau beri catatan..."
                      value={activeCommentJournalId === j.id ? commentText : ''}
                      onFocus={() => setActiveCommentJournalId(j.id)}
                      onChange={(e) => {
                        setActiveCommentJournalId(j.id);
                        setCommentText(e.target.value);
                      }}
                      className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      disabled={submittingComment}
                      onClick={() => handleAddComment(j.id)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3 h-3" /> Balas
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal Form */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-800 text-base">
                  {isEditing ? 'Edit Jurnal Kegiatan' : 'Tulis Jurnal Kegiatan Harian'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
                    <input
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Jam Mulai</label>
                    <input
                      type="time"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Jam Selesai</label>
                    <input
                      type="time"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Kegiatan / Topik Pekerjaan</label>
                  <input
                    type="text"
                    required
                    value={formData.activityTitle}
                    onChange={(e) => setFormData({ ...formData, activityTitle: e.target.value })}
                    placeholder="contoh: Slicing UI Halaman Checkout & Integrasi API"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi Detail Aktivitas</label>
                  <textarea
                    required
                    rows={4}
                    value={formData.activityDesc}
                    onChange={(e) => setFormData({ ...formData, activityDesc: e.target.value })}
                    placeholder="Jelaskan secara rinci apa yang Anda kerjakan, tools yang digunakan, dsb..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Hasil yang Dicapai (Opsional)</label>
                    <textarea
                      rows={2}
                      value={formData.results}
                      onChange={(e) => setFormData({ ...formData, results: e.target.value })}
                      placeholder="Hasil output pekerjaan..."
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Kendala & Solusi (Opsional)</label>
                    <textarea
                      rows={2}
                      value={formData.obstacles}
                      onChange={(e) => setFormData({ ...formData, obstacles: e.target.value })}
                      placeholder="Masalah yang dihadapi..."
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Existing Attachments in Edit Mode */}
                {isEditing && existingAttachments.length > 0 && (
                  <div className="pt-2 border-t border-slate-100">
                    <label className="block text-xs font-bold text-slate-700 mb-2">Foto Lampiran Tersimpan ({existingAttachments.length}):</label>
                    <div className="grid grid-cols-3 gap-2">
                      {existingAttachments.map((att) => (
                        <div key={att.id} className="relative rounded-xl overflow-hidden border border-slate-200 group">
                          <img
                            src={`${getBackendBaseUrl()}${att.filePath}`}
                            alt={att.fileName || 'Lampiran'}
                            className="w-full h-20 object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleDeleteAttachment(att.id)}
                            disabled={deletingAttId === att.id}
                            className="absolute top-1 right-1 px-1.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-bold shadow transition flex items-center gap-0.5 cursor-pointer"
                          >
                            {deletingAttId === att.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <>
                                <Trash2 className="w-3 h-3" /> Hapus
                              </>
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Upload New Multi-Files */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Upload Foto Dokumentasi Baru (Bisa pilih lebih dari 1 file)
                  </label>

                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition border border-indigo-200">
                      <Paperclip className="w-3.5 h-3.5" /> Pilih Beberapa File Foto...
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {selectedFiles.length} file dipilih (Maks 5)
                    </span>
                  </div>

                  {/* Selected Files List Preview */}
                  {selectedFiles.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {selectedFiles.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                          <div className="flex items-center gap-2 overflow-hidden">
                            <ImageIcon className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span className="truncate text-slate-700 font-medium text-[11px] max-w-[220px]">{file.name}</span>
                            <span className="text-[10px] text-slate-400">({(file.size / 1024).toFixed(0)} KB)</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveSelectedFile(idx)}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <input
                    type="checkbox"
                    id="draftCheckbox"
                    checked={formData.isDraft}
                    onChange={(e) => setFormData({ ...formData, isDraft: e.target.checked })}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="draftCheckbox" className="text-xs font-medium text-slate-600">
                    Simpan sebagai Draf sementara (Belum dikirim ke pembimbing)
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {formData.isDraft ? 'Simpan Draf' : 'Kirim Jurnal'}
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
