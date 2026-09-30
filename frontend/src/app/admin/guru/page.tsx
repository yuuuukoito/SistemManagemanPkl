'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  Search,
  Plus,
  Trash2,
  Edit,
  GraduationCap,
  X,
  Loader2,
  Phone,
  Mail,
  FileSpreadsheet,
  Users,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { CsvImportModal } from '@/components/common/CsvImportModal';

export default function AdminGuruPage() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    nip: '',
    position: 'Guru Produktif RPL',
    contact: '',
  });

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Apakah Anda yakin ingin menghapus ${selectedIds.length} data guru yang dipilih?`)) {
      const res = await api.post('/teachers/bulk-delete', { ids: selectedIds });
      if (res.success) {
        setSelectedIds([]);
        loadTeachers();
      } else {
        alert(res.message || 'Gagal menghapus data guru massal.');
      }
    }
  };

  const loadTeachers = async () => {
    setLoading(true);
    const res = await api.get(`/teachers?search=${encodeURIComponent(search)}`);
    if (res.success && res.data) {
      setTeachers(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadTeachers();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadTeachers();
  };

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedId(null);
    setFormData({
      name: '',
      email: '',
      nip: '',
      position: 'Guru Produktif RPL',
      contact: '',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (t: any) => {
    setIsEditing(true);
    setSelectedId(t.id);
    setFormData({
      name: t.user?.name || '',
      email: t.user?.email || '',
      nip: t.nip || '',
      position: t.position || '',
      contact: t.contact || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    let res;
    if (isEditing && selectedId) {
      res = await api.put(`/teachers/${selectedId}`, formData);
    } else {
      res = await api.post('/teachers', formData);
    }

    if (res.success) {
      setShowModal(false);
      loadTeachers();
    } else {
      setMessage(res.message || 'Gagal menyimpan data guru.');
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data guru ${name}?`)) {
      const res = await api.delete(`/teachers/${id}`);
      if (res.success) {
        loadTeachers();
      } else {
        alert(res.message || 'Gagal menghapus guru.');
      }
    }
  };

  const totalTeachers = teachers.length;
  const activeSupervisors = teachers.filter((t) => (t.placements?.length || 0) > 0).length;
  const totalStudentsGuided = teachers.reduce((acc, t) => acc + (t.placements?.length || 0), 0);

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        {/* Top Header matching PantauPKL Theme */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Data Guru Pembimbing Sekolah
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Kelola profil guru pembimbing sekolah, alokasi siswa bimbingan di DUDI, dan monitoring jurnal magang.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowImportModal(true)}
              className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Import CSV
            </button>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> + Tambah Guru Pembimbing
            </button>
          </div>
        </div>

        {/* 3 Metric Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">TOTAL GURU TERDAFTAR</span>
              <div className="w-7 h-7 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1.5">{totalTeachers} Guru</div>
            <span className="text-[11px] text-slate-500 font-medium mt-1 block">
              Guru SMK Muhammadiyah Pakem
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">GURU PEMBIMBING AKTIF</span>
              <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-emerald-700 mt-1.5">{activeSupervisors} Aktif</div>
            <span className="text-[11px] text-emerald-600 font-bold mt-1 block">
              Memiliki siswa bimbingan aktif
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">TOTAL SISWA DIBIMBING</span>
              <div className="w-7 h-7 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1.5">{totalStudentsGuided} Siswa</div>
            <span className="text-[11px] text-teal-700 font-medium mt-1 block">
              Terdistribusi ke DUDI
            </span>
          </div>
        </div>

        {/* Search Bar & Sort */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, NIP, atau email guru..."
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00695C] focus:bg-white transition"
            />
          </form>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {teachers.length > 0 && (
              <label className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100 transition">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded text-[#00695C] focus:ring-[#00695C] cursor-pointer"
                  checked={selectedIds.length === teachers.length}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedIds(teachers.map((t) => t.id));
                    } else {
                      setSelectedIds([]);
                    }
                  }}
                />
                <span>Pilih Semua ({teachers.length})</span>
              </label>
            )}

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00695C] font-bold text-slate-700 cursor-pointer"
            >
              <option value="asc">Urutkan: A - Z</option>
              <option value="desc">Urutkan: Z - A</option>
            </select>
          </div>
        </div>

        {/* Selected Action Bar */}
        {selectedIds.length > 0 && (
          <div className="bg-[#042F2C] text-white p-3.5 rounded-2xl flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="flex items-center gap-2 text-xs font-bold pl-2">
              <span className="w-6 h-6 rounded-full bg-emerald-500 text-[#042F2C] flex items-center justify-center text-[11px] font-black">
                {selectedIds.length}
              </span>
              <span>Guru Pembimbing Terpilih</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedIds([])}
                className="px-3 py-1.5 bg-emerald-900/60 hover:bg-emerald-900 text-teal-100 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Batal Pilihan
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus {selectedIds.length} Guru
              </button>
            </div>
          </div>
        )}

        {/* Teachers Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-black text-[11px] border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5 w-10 text-center">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded text-[#00695C] focus:ring-[#00695C] cursor-pointer"
                      checked={teachers.length > 0 && selectedIds.length === teachers.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIds(teachers.map((t) => t.id));
                        } else {
                          setSelectedIds([]);
                        }
                      }}
                    />
                  </th>
                  <th className="px-6 py-3.5">Nama Guru Pembimbing</th>
                  <th className="px-6 py-3.5">NIP</th>
                  <th className="px-6 py-3.5">Jabatan / Kompetensi</th>
                  <th className="px-6 py-3.5">Kontak</th>
                  <th className="px-6 py-3.5">Bimbingan Siswa</th>
                  <th className="px-6 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#00695C]" />
                      Memuat data guru pembimbing...
                    </td>
                  </tr>
                ) : teachers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                      Belum ada data guru pembimbing yang tersimpan.
                    </td>
                  </tr>
                ) : (
                  [...teachers]
                    .sort((a, b) => {
                      const nameA = (a.user?.name || '').toLowerCase();
                      const nameB = (b.user?.name || '').toLowerCase();
                      return sortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
                    })
                    .map((t) => (
                      <tr
                        key={t.id}
                        className={`transition ${
                          selectedIds.includes(t.id) ? 'bg-teal-50/50' : 'hover:bg-slate-50/80'
                        }`}
                      >
                        <td className="px-4 py-4 text-center">
                          <input
                            type="checkbox"
                            className="w-4 h-4 rounded text-[#00695C] focus:ring-[#00695C] cursor-pointer"
                            checked={selectedIds.includes(t.id)}
                            onChange={() => {
                              setSelectedIds((prev) =>
                                prev.includes(t.id) ? prev.filter((id) => id !== t.id) : [...prev, t.id]
                              );
                            }}
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-teal-50 text-[#00695C] border border-teal-200/60 flex items-center justify-center font-black text-xs shrink-0">
                              {(t.user?.name || 'G')[0]}
                            </div>
                            <div>
                              <div className="font-black text-slate-900">{t.user?.name}</div>
                              <div className="text-[11px] text-slate-400">{t.user?.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-slate-700">{t.nip}</td>
                        <td className="px-6 py-4 text-slate-800 font-semibold">{t.position || '-'}</td>
                        <td className="px-6 py-4 text-slate-600">{t.contact || '-'}</td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-teal-50 text-[#00695C] border border-teal-200/60">
                            {t.placements?.length || 0} Siswa Dibimbing
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-1">
                          <button
                            onClick={() => handleOpenEdit(t)}
                            className="p-1.5 text-slate-500 hover:text-[#00695C] hover:bg-teal-50 rounded-lg transition cursor-pointer"
                            title="Edit Guru"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(t.id, t.user?.name)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                            title="Hapus Guru"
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

        {/* Modal Tambah / Edit Guru */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-black text-slate-900 text-base">
                  {isEditing ? 'Edit Data Guru Pembimbing' : 'Tambah Guru Pembimbing Baru'}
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap & Gelar</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                    placeholder="contoh: Drs. Bambang Sutrisno, M.Pd."
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">NIP (Nomor Induk Pegawai)</label>
                  <input
                    type="text"
                    required
                    value={formData.nip}
                    onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                    placeholder="contoh: 198501152010011002"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Sekolah</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                      placeholder="bambang@smk.sch.id"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">No. WhatsApp / Kontak</label>
                    <input
                      type="text"
                      value={formData.contact}
                      onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                      placeholder="08123456789"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Jabatan / Kompetensi Keahlian</label>
                  <input
                    type="text"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                    placeholder="Ketua Program Keahlian RPL / Guru Produktif"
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
                    {isEditing ? 'Simpan Perubahan' : 'Tambahkan Guru'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <CsvImportModal
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          title="Import Massal Data Guru Pembimbing"
          entityName="Guru Pembimbing"
          fields={[
            { key: 'name', label: 'Nama Lengkap Guru', required: true },
            { key: 'nip', label: 'NIP', required: true },
            { key: 'email', label: 'Email' },
            { key: 'position', label: 'Jabatan / Matpel' },
            { key: 'contact', label: 'No HP' },
          ]}
          sampleData={[
            {
              name: 'Drs. Bambang Sutrisno, M.Pd.',
              nip: '197501012005011001',
              email: 'bambang@guru.smk.sch.id',
              position: 'Guru Produktif RPL',
              contact: '081234567891',
            },
            {
              name: 'Endang Rahayu, S.Kom.',
              nip: '198203152009022003',
              email: 'endang@guru.smk.sch.id',
              position: 'Koordinator Pembimbing PKL',
              contact: '081298765433',
            },
          ]}
          onImport={(items) => api.post('/teachers/bulk-import', { items })}
          onSuccess={() => {
            setShowImportModal(false);
            loadTeachers();
          }}
        />
      </div>
    </DashboardLayout>
  );
}
