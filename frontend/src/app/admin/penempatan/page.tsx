'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import { Search, Plus, Trash2, Edit, Layers, X, Loader2, Building2, User, GraduationCap, Calendar } from 'lucide-react';

export default function AdminPenempatanPage() {
  const [placements, setPlacements] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [periods, setPeriods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState({
    studentId: '',
    companyId: '',
    periodId: '',
    teacherId: '',
    companySupervisorId: '',
    division: 'Software Development',
    status: 'BERJALAN',
    notes: '',
  });

  const loadData = async () => {
    setLoading(true);
    const [resP, resS, resC, resT, resPer] = await Promise.all([
      api.get(`/placements?search=${encodeURIComponent(search)}`),
      api.get('/students'),
      api.get('/companies'),
      api.get('/teachers'),
      api.get('/placements/periods'),
    ]);

    if (resP.success && resP.data) setPlacements(resP.data);
    if (resS.success && resS.data) setStudents(resS.data);
    if (resC.success && resC.data) setCompanies(resC.data);
    if (resT.success && resT.data) setTeachers(resT.data);
    if (resPer.success && resPer.data) setPeriods(resPer.data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedId(null);
    setFormData({
      studentId: students.length > 0 ? String(students[0].id) : '',
      companyId: companies.length > 0 ? String(companies[0].id) : '',
      periodId: periods.length > 0 ? String(periods[0].id) : '',
      teacherId: teachers.length > 0 ? String(teachers[0].id) : '',
      companySupervisorId: '',
      division: 'Web Application Development',
      status: 'BERJALAN',
      notes: '',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (p: any) => {
    setIsEditing(true);
    setSelectedId(p.id);
    setFormData({
      studentId: String(p.studentId),
      companyId: String(p.companyId),
      periodId: String(p.periodId),
      teacherId: p.teacherId ? String(p.teacherId) : '',
      companySupervisorId: p.companySupervisorId ? String(p.companySupervisorId) : '',
      division: p.division || '',
      status: p.status,
      notes: p.notes || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    let res;
    if (isEditing && selectedId) {
      res = await api.put(`/placements/${selectedId}`, formData);
    } else {
      res = await api.post('/placements', formData);
    }

    if (res.success) {
      setShowModal(false);
      loadData();
    } else {
      setMessage(res.message || 'Gagal menyimpan penempatan.');
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Hapus penempatan PKL untuk ${name}?`)) {
      const res = await api.delete(`/placements/${id}`);
      if (res.success) {
        loadData();
      } else {
        alert(res.message || 'Gagal menghapus penempatan.');
      }
    }
  };

  // Selected company's supervisors
  const selectedCompanyObj = companies.find((c) => String(c.id) === String(formData.companyId));
  const availableSupervisors = selectedCompanyObj?.supervisors || [];

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Penempatan Siswa PKL</h1>
            <p className="text-xs text-slate-500 mt-1">
              Hubungkan siswa dengan perusahaan mitra, guru pembimbing sekolah, dan mentor lapangan DUDI.
            </p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> + Hubungkan / Buat Penempatan
          </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[11px] border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Nama Siswa</th>
                  <th className="px-6 py-3.5">Perusahaan & Divisi</th>
                  <th className="px-6 py-3.5">Guru Pembimbing</th>
                  <th className="px-6 py-3.5">Mentor DUDI</th>
                  <th className="px-6 py-3.5">Periode PKL</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-500" />
                      Memuat penempatan...
                    </td>
                  </tr>
                ) : placements.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                      Belum ada data penempatan siswa.
                    </td>
                  </tr>
                ) : (
                  placements.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800">{p.student.user.name}</div>
                        <div className="text-[11px] text-slate-400">{p.student.className} • NIS: {p.student.nis}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-indigo-700">{p.company.name}</div>
                        <div className="text-[11px] text-slate-500">Divisi: {p.division || 'Umum'}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        {p.teacher?.user.name || <span className="text-slate-400 italic">Belum ditentukan</span>}
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        {p.companySupervisor?.user.name || <span className="text-slate-400 italic">Belum ditentukan</span>}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {p.period?.academicYear}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          p.status === 'BERJALAN' ? 'bg-emerald-100 text-emerald-800' :
                          p.status === 'SELESAI' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-1">
                        <a
                          href={`/laporan/cetak/${p.id}`}
                          target="_blank"
                          className="px-2.5 py-1 text-[11px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg inline-block transition"
                        >
                          Lihat Lembar PKL
                        </a>
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id, p.student.user.name)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-800 text-base">
                  {isEditing ? 'Edit Penempatan PKL' : 'Buat Penempatan PKL Siswa'}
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
                {!isEditing && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Pilih Siswa</label>
                    <select
                      required
                      value={formData.studentId}
                      onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    >
                      {students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.user.name} ({s.className} - NIS: {s.nis})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Perusahaan Mitra (DUDI)</label>
                    <select
                      required
                      value={formData.companyId}
                      onChange={(e) => setFormData({ ...formData, companyId: e.target.value, companySupervisorId: '' })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    >
                      {companies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Periode PKL</label>
                    <select
                      required
                      value={formData.periodId}
                      onChange={(e) => setFormData({ ...formData, periodId: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    >
                      {periods.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.academicYear})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Guru Pembimbing Sekolah</label>
                    <select
                      value={formData.teacherId}
                      onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Pilih Guru Pembimbing --</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.user.name} ({t.nip})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Mentor Industri (DUDI)</label>
                    <select
                      value={formData.companySupervisorId}
                      onChange={(e) => setFormData({ ...formData, companySupervisorId: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Pilih Mentor DUDI --</option>
                      {availableSupervisors.map((s: any) => (
                        <option key={s.id} value={s.id}>
                          {s.user.name} ({s.position || 'Mentor'})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Divisi / Bagian</label>
                    <input
                      type="text"
                      value={formData.division}
                      onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="Web Development / UI Design"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status Penempatan</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    >
                      <option value="BERJALAN">BERJALAN</option>
                      <option value="SELESAI">SELESAI</option>
                      <option value="DIBATALKAN">DIBATALKAN</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Khusus</label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    placeholder="Catatan penempatan..."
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
                    {isEditing ? 'Simpan Perubahan' : 'Buat Penempatan'}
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
