'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  Plus,
  Calendar,
  Edit,
  X,
  Loader2,
  CheckCircle2,
  Clock,
  Users,
  Layers,
  CalendarCheck,
} from 'lucide-react';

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

  const totalPeriods = periods.length;
  const activePeriods = periods.filter((p) => p.status === 'AKTIF').length;
  const totalStudents = periods.reduce((acc, p) => acc + (p._count?.placements || 0), 0);

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        {/* Header matching Page 36 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Manajemen Periode PKL
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Atur kalender tahun ajaran pelaksanaan magang, jadwal mulai hingga selesainya kegiatan, dan pantau kuota penempatan.
            </p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> + Buat Periode PKL Baru
          </button>
        </div>

        {/* 3 Metric Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">TOTAL PERIODE</span>
              <div className="w-7 h-7 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1.5">{totalPeriods} Batch</div>
            <span className="text-[11px] text-slate-500 font-medium mt-1 block">
              Tercatat dalam sistem
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">PERIODE BERJALAN</span>
              <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CalendarCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-emerald-700 mt-1.5">{activePeriods} Aktif</div>
            <span className="text-[11px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Presensi & Jurnal Terbuka
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">SISWA DITEMPATKAN</span>
              <div className="w-7 h-7 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1.5">{totalStudents} Siswa</div>
            <span className="text-[11px] text-teal-700 font-bold mt-1 block">
              Terdistribusi ke DUDI
            </span>
          </div>
        </div>

        {/* Periods Grid matching Page 36 & 37 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {loading ? (
            <div className="col-span-full py-16 text-center text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin mx-auto mb-2 text-[#00695C]" />
              <p className="text-xs font-semibold">Memuat data periode PKL...</p>
            </div>
          ) : periods.length === 0 ? (
            <div className="col-span-full py-16 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">Belum ada periode PKL.</p>
              <p className="text-xs text-slate-400 mt-1">Klik &ldquo;+ Buat Periode PKL Baru&rdquo; untuk memulai.</p>
            </div>
          ) : (
            periods.map((p) => {
              const isActive = p.status === 'AKTIF';
              const isPrep = p.status === 'PERSIAPAN';

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-teal-300 hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wide border ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : isPrep
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        ● {p.status}
                      </span>
                      <span className="text-xs font-black text-[#00695C] bg-teal-50 px-2 py-0.5 rounded-lg border border-teal-200/50">
                        TA {p.academicYear}
                      </span>
                    </div>

                    <h3 className="font-black text-slate-900 text-sm leading-snug">{p.name}</h3>

                    <div className="mt-4 space-y-2 text-xs text-slate-600 bg-slate-50/80 p-3.5 rounded-xl border border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Tanggal Mulai:</span>
                        <b className="text-slate-800">
                          {p.startDate ? new Date(p.startDate).toLocaleDateString('id-ID', { dateStyle: 'medium' }) : '-'}
                        </b>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Tanggal Selesai:</span>
                        <b className="text-slate-800">
                          {p.endDate ? new Date(p.endDate).toLocaleDateString('id-ID', { dateStyle: 'medium' }) : '-'}
                        </b>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                        <span className="text-slate-500 font-medium">Siswa Terdaftar:</span>
                        <b className="text-[#00695C] font-black">{p._count?.placements || 0} Siswa Magang</b>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-medium">ID Periode #{p.id}</span>
                    <button
                      onClick={() => handleOpenEdit(p)}
                      className="px-3 py-1.5 text-xs font-bold text-[#00695C] hover:bg-teal-50 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" /> Edit Periode
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-black text-slate-900 text-base">
                  {isEditing ? 'Edit Periode PKL' : 'Buat Periode PKL Baru'}
                </h3>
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Periode</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                    placeholder="contoh: Periode PKL Semester Gasal 2025/2026"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tahun Ajaran</label>
                    <input
                      type="text"
                      required
                      value={formData.academicYear}
                      onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                      placeholder="2025/2026"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Status Periode</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C] font-bold"
                    >
                      <option value="PERSIAPAN">PERSIAPAN</option>
                      <option value="AKTIF">AKTIF</option>
                      <option value="SELESAI">SELESAI</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Mulai</label>
                    <input
                      type="date"
                      required
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Selesai</label>
                    <input
                      type="date"
                      required
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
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
                    className="px-4 py-2 text-xs font-bold bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl transition flex items-center gap-1.5 shadow-md shadow-teal-900/20"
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
