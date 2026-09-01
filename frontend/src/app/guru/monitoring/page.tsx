'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import { ClipboardList, Plus, Trash2, Edit, X, Loader2, CheckCircle2, AlertCircle, Building2 } from 'lucide-react';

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

  return (
    <DashboardLayout allowedRoles={['TEACHER', 'ADMIN_PKL', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Catatan Monitoring Lapangan</h1>
            <p className="text-xs text-slate-500 mt-1">
              Dokumentasikan hasil kunjungan berkala, koordinasi dengan mentor industri, dan evaluasi adaptasi siswa.
            </p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> + Tambah Catatan Monitoring
          </button>
        </div>

        {/* Monitoring Cards */}
        <div className="space-y-4">
          {loading ? (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
              Memuat data monitoring...
            </div>
          ) : monitorings.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200">
              Belum ada catatan monitoring lapangan yang dibuat.
            </div>
          ) : (
            monitorings.map((m) => (
              <div key={m.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-xs font-bold text-indigo-600">
                      {new Date(m.date).toLocaleDateString('id-ID', { dateStyle: 'full' })}
                    </span>
                    <h3 className="font-bold text-slate-800 text-sm mt-0.5">
                      Siswa: {m.placement?.student?.user?.name} ({m.placement?.company?.name})
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      m.statusFlag === 'NORMAL' ? 'bg-emerald-100 text-emerald-800' :
                      m.statusFlag === 'PERLU_REVIEW' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      Kondisi: {m.statusFlag}
                    </span>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <div>
                    <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Hasil Koordinasi / Observasi:</h4>
                    <p className="text-slate-700 mt-1 leading-relaxed">{m.notes}</p>
                  </div>

                  {m.followUp && (
                    <div className="pt-2 border-t border-slate-100">
                      <h4 className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">Tindak Lanjut & Rekomendasi:</h4>
                      <p className="text-slate-700 mt-1">{m.followUp}</p>
                    </div>
                  )}

                  <div className="text-[10px] text-slate-400 pt-2 flex items-center justify-between">
                    <span>Guru Pembimbing: <b>{m.teacher?.user?.name}</b></span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-800 text-base">Tambah Catatan Monitoring Lapangan</h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {message && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 text-xs rounded-xl">
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pilih Siswa / Penempatan</label>
                  <select
                    required
                    value={formData.placementId}
                    onChange={(e) => setFormData({ ...formData, placementId: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500 font-medium"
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
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Kunjungan / Koordinasi</label>
                    <input
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status Perkembangan Siswa</label>
                    <select
                      value={formData.statusFlag}
                      onChange={(e) => setFormData({ ...formData, statusFlag: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500 font-bold"
                    >
                      <option value="NORMAL">Normal / Berjalan Baik</option>
                      <option value="PERLU_REVIEW">Perlu Perhatian Khusus</option>
                      <option value="BERMASALAH">Bermasalah / Butuh Tindakan</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Hasil Observasi & Diskusi Mentor</label>
                  <textarea
                    required
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Uraikan hasil pembicaraan dengan mentor dan pengamatan langsung terhadap siswa..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tindak Lanjut / Saran Perbaikan</label>
                  <textarea
                    rows={2}
                    value={formData.followUp}
                    onChange={(e) => setFormData({ ...formData, followUp: e.target.value })}
                    placeholder="Langkah tindak lanjut berikutnya..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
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
                    className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition flex items-center gap-1.5"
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
