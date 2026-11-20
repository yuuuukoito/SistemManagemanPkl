'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  ClipboardList,
  Plus,
  Trash2,
  Edit,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Building2,
  Calendar,
  Compass,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export default function GuruMonitoringPage() {
  const [monitorings, setMonitorings] = useState<any[]>([]);
  const [placements, setPlacements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState({
    placementId: '',
    date: new Date().toISOString().split('T')[0],
    statusFlag: 'NORMAL',
    notes: '',
    followUp: '',
  });

  const loadData = async () => {
    setLoading(true);
    const [resM, resP] = await Promise.all([
      api.get('/monitoring'),
      api.get('/placements'),
    ]);

    if (resM.success && resM.data) setMonitorings(resM.data);
    if (resP.success && resP.data) setPlacements(resP.data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedId(null);
    setFormData({
      placementId: placements.length > 0 ? String(placements[0].id) : '',
      date: new Date().toISOString().split('T')[0],
      statusFlag: 'NORMAL',
      notes: '',
      followUp: '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    let res;
    if (isEditing && selectedId) {
      res = await api.put(`/monitoring/${selectedId}`, formData);
    } else {
      res = await api.post('/monitoring', formData);
    }

    if (res.success) {
      setShowModal(false);
      loadData();
    } else {
      setMessage(res.message || 'Gagal menyimpan catatan monitoring.');
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Hapus catatan monitoring ini?')) {
      const res = await api.delete(`/monitoring/${id}`);
      if (res.success) {
        loadData();
      }
    }
  };

  const normalCount = monitorings.filter((m) => m.statusFlag === 'NORMAL').length;
  const reviewCount = monitorings.filter((m) => m.statusFlag === 'PERLU_REVIEW').length;
  const troubleCount = monitorings.filter((m) => m.statusFlag === 'BERMASALAH').length;

  return (
    <DashboardLayout allowedRoles={['TEACHER', 'ADMIN_PKL', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Monitoring PKL (Monev)
            </h1>
          </div>
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Catat Monitoring
          </button>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Kunjungan</span>
              <div className="w-7 h-7 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center">
                <ClipboardList className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1.5">{monitorings.length} Log</div>
            <span className="text-[11px] text-slate-500 font-medium mt-1 block">Terdokumentasi</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Normal</span>
              <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-emerald-700 mt-1.5">{normalCount} Kunjungan</div>
            <span className="text-[11px] text-emerald-600 font-bold mt-1 block">Berjalan lancar</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Perlu Perhatian</span>
              <div className="w-7 h-7 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <AlertCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-amber-700 mt-1.5">{reviewCount} Siswa</div>
            <span className="text-[11px] text-amber-600 font-bold mt-1 block">Butuh tindak lanjut</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">DUDI Dipantau</span>
              <div className="w-7 h-7 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1.5">{placements.length} DUDI</div>
            <span className="text-[11px] text-teal-700 font-medium mt-1 block">Mitra aktif</span>
          </div>
        </div>

        {/* Monitoring Cards List */}
        <div className="space-y-4">
          {loading ? (
            <div className="bg-white rounded-2xl p-16 text-center text-slate-400 border border-slate-200">
              <Loader2 className="w-7 h-7 animate-spin mx-auto mb-2 text-[#00695C]" />
              <p className="text-xs font-semibold">Memuat catatan monitoring lapangan...</p>
            </div>
          ) : monitorings.length === 0 ? (
            <div className="bg-white rounded-2xl p-16 text-center text-slate-400 border border-slate-200">
              <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">Belum ada catatan monitoring lapangan.</p>
              <p className="text-xs text-slate-400 mt-1">Klik &ldquo;+ Tambah Catatan Monitoring&rdquo; untuk memulai dokumentasi.</p>
            </div>
          ) : (
            monitorings.map((m) => (
              <div key={m.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-teal-300 transition">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#00695C] border border-teal-200/60 flex items-center justify-center font-black text-sm shrink-0">
                      {(m.placement?.student?.user?.name || 'S')[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-black text-slate-900 text-sm">
                          {m.placement?.student?.user?.name || 'Siswa'}
                        </h3>
                        <span className="text-xs font-bold text-[#00695C] bg-teal-50 px-2 py-0.5 rounded-lg border border-teal-200/50">
                          {m.placement?.company?.name || 'DUDI'}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-slate-400">
                        {new Date(m.date).toLocaleDateString('id-ID', { dateStyle: 'full' })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap shrink-0 select-none ${
                        m.statusFlag === 'NORMAL'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : m.statusFlag === 'PERLU_REVIEW'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      <span
                        className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${
                          m.statusFlag === 'NORMAL'
                            ? 'bg-emerald-500'
                            : m.statusFlag === 'PERLU_REVIEW'
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                      />
                      <span>Kondisi: {m.statusFlag}</span>
                    </span>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      title="Hapus Catatan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-100">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                      Hasil Koordinasi & Pengamatan Lapangan:
                    </h4>
                    <p className="text-slate-800 mt-1 leading-relaxed font-medium">{m.notes}</p>
                  </div>

                  {m.followUp && (
                    <div className="p-3 bg-teal-50/50 rounded-xl border border-teal-200/50">
                      <h4 className="text-[10px] font-black text-[#00695C] uppercase tracking-wider">
                        Tindak Lanjut & Rekomendasi:
                      </h4>
                      <p className="text-slate-800 mt-1 font-medium">{m.followUp}</p>
                    </div>
                  )}

                  <div className="text-[11px] text-slate-500 pt-1 flex items-center justify-between border-t border-slate-100">
                    <span>
                      Guru Pembimbing: <b className="text-slate-800">{m.teacher?.user?.name || 'Guru Pembimbing'}</b>
                    </span>
                    <span className="text-teal-700 font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Terverifikasi Sistem
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal Tambah Monitoring */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-black text-slate-900 text-base">Tambah Catatan Monitoring Lapangan</h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {message && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 text-xs rounded-xl font-bold">
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Pilih Siswa / Penempatan</label>
                  <select
                    required
                    value={formData.placementId}
                    onChange={(e) => setFormData({ ...formData, placementId: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C] font-medium"
                  >
                    {placements.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.student.user.name} - {p.company.name} ({p.division || 'Umum'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Kunjungan / Koordinasi</label>
                    <input
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Status Perkembangan Siswa</label>
                    <select
                      value={formData.statusFlag}
                      onChange={(e) => setFormData({ ...formData, statusFlag: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C] font-bold"
                    >
                      <option value="NORMAL">Normal / Berjalan Baik</option>
                      <option value="PERLU_REVIEW">Perlu Perhatian Khusus</option>
                      <option value="BERMASALAH">Bermasalah / Butuh Tindakan</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Hasil Observasi & Diskusi Mentor</label>
                  <textarea
                    required
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Uraikan hasil pembicaraan dengan mentor dan pengamatan langsung terhadap siswa..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tindak Lanjut / Saran Perbaikan</label>
                  <textarea
                    rows={2}
                    value={formData.followUp}
                    onChange={(e) => setFormData({ ...formData, followUp: e.target.value })}
                    placeholder="Langkah tindak lanjut berikutnya..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                  />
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
                    className="px-4 py-2 text-xs font-bold bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl transition flex items-center gap-1.5 shadow-md shadow-teal-900/20"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Simpan Catatan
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
