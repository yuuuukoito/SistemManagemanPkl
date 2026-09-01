'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import { Plus, Calendar, Edit, X, Loader2, CheckCircle2 } from 'lucide-react';

export default function AdminPeriodePage() {
  const [periods, setPeriods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    academicYear: '2025/2026',
    startDate: '',
    endDate: '',
    status: 'AKTIF',
  });

  const loadPeriods = async () => {
    setLoading(true);
    const res = await api.get('/placements/periods');
    if (res.success && res.data) {
      setPeriods(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPeriods();
  }, []);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedId(null);
    setFormData({
      name: 'Periode PKL Semester Genap 2025/2026',
      academicYear: '2025/2026',
      startDate: '2026-01-05',
      endDate: '2026-06-30',
      status: 'PERSIAPAN',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (p: any) => {
    setIsEditing(true);
    setSelectedId(p.id);
    setFormData({
      name: p.name,
      academicYear: p.academicYear,
      startDate: p.startDate ? p.startDate.split('T')[0] : '',
      endDate: p.endDate ? p.endDate.split('T')[0] : '',
      status: p.status,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    let res;
    if (isEditing && selectedId) {
      res = await api.put(`/placements/periods/${selectedId}`, formData);
    } else {
      res = await api.post('/placements/periods', formData);
    }

    if (res.success) {
      setShowModal(false);
      loadPeriods();
    } else {
      setMessage(res.message || 'Gagal menyimpan periode.');
    }
    setSubmitting(false);
  };

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Manajemen Periode PKL</h1>
            <p className="text-xs text-slate-500 mt-1">
              Atur kalender tahun ajaran pelaksanaan PKL, rentang waktu mulai hingga berakhirnya kegiatan.
            </p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Buat Periode PKL Baru
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {loading ? (
            <div className="col-span-full py-12 text-center text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
              Memuat data periode...
            </div>
          ) : (
            periods.map((p) => (
              <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      p.status === 'AKTIF' ? 'bg-emerald-100 text-emerald-800' :
                      p.status === 'SELESAI' ? 'bg-slate-100 text-slate-700' : 'bg-amber-100 text-amber-800'
                    }`}>
                      Status: {p.status}
                    </span>
                    <span className="text-xs font-bold text-indigo-600">{p.academicYear}</span>
                  </div>

                  <h3 className="font-bold text-slate-800 text-sm">{p.name}</h3>

                  <div className="mt-4 space-y-1 text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="flex justify-between">
                      <span>Tanggal Mulai:</span>
                      <b className="text-slate-700">{new Date(p.startDate).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</b>
                    </div>
                    <div className="flex justify-between">
                      <span>Tanggal Selesai:</span>
                      <b className="text-slate-700">{new Date(p.endDate).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</b>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-200">
                      <span>Total Siswa PKL:</span>
                      <b className="text-indigo-600">{p._count?.placements || 0} Siswa Ditempatkan</b>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                  <button
                    onClick={() => handleOpenEdit(p)}
                    className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition flex items-center gap-1.5"
                  >
                    <Edit className="w-3.5 h-3.5" /> Edit Periode
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-800 text-base">
                  {isEditing ? 'Edit Periode PKL' : 'Buat Periode PKL Baru'}
                </h3>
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Periode</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    placeholder="contoh: Periode PKL Semester Gasal 2025/2026"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun Ajaran</label>
                    <input
                      type="text"
                      required
                      value={formData.academicYear}
                      onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="2025/2026"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status Periode</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    >
                      <option value="PERSIAPAN">PERSIAPAN</option>
                      <option value="AKTIF">AKTIF</option>
                      <option value="SELESAI">SELESAI</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Mulai</label>
                    <input
                      type="date"
                      required
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Selesai</label>
                    <input
                      type="date"
                      required
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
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
                    {isEditing ? 'Simpan Perubahan' : 'Buat Periode'}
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
