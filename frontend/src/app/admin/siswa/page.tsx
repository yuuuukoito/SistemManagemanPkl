'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import { Search, Plus, Trash2, Edit, CheckCircle2, User, Phone, MapPin, X, Loader2, FileSpreadsheet } from 'lucide-react';
import { CsvImportModal } from '@/components/common/CsvImportModal';

export default function AdminSiswaPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    nis: '',
    nisn: '',
    className: 'XII RPL 1',
    major: 'Rekayasa Perangkat Lunak',
    contact: '',
    address: '',
    status: 'AKTIF',
  });

  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Apakah Anda yakin ingin menghapus ${selectedIds.length} data siswa yang dipilih?`)) {
      const res = await api.post('/students/bulk-delete', { ids: selectedIds });
      if (res.success) {
        setSelectedIds([]);
        loadStudents();
      } else {
        alert(res.message || 'Gagal menghapus data siswa massal.');
      }
    }
  };

  const loadStudents = async () => {
    setLoading(true);
    let query = `?search=${encodeURIComponent(search)}`;
    if (filterClass) query += `&className=${encodeURIComponent(filterClass)}`;

    const res = await api.get(`/students${query}`);
    if (res.success && res.data) {
      setStudents(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadStudents();
  }, [filterClass]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadStudents();
  };

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedId(null);
    setFormData({
      name: '',
      email: '',
      nis: '',
      nisn: '',
      className: 'XII RPL 1',
      major: 'Rekayasa Perangkat Lunak',
      contact: '',
      address: '',
      status: 'AKTIF',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (s: any) => {
    setIsEditing(true);
    setSelectedId(s.id);
    setFormData({
      name: s.user.name,
      email: s.user.email,
      nis: s.nis,
      nisn: s.nisn,
      className: s.className,
      major: s.major,
      contact: s.contact || '',
      address: s.address || '',
      status: s.status,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    let res;
    if (isEditing && selectedId) {
      res = await api.put(`/students/${selectedId}`, formData);
    } else {
      res = await api.post('/students', formData);
    }

    if (res.success) {
      setShowModal(false);
      loadStudents();
    } else {
      setMessage(res.message || 'Terjadi kesalahan.');
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data siswa ${name}?`)) {
      const res = await api.delete(`/students/${id}`);
      if (res.success) {
        loadStudents();
      } else {
        alert(res.message || 'Gagal menghapus siswa.');
      }
    }
  };

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        {/* Title & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Master Data Siswa PKL</h1>
            <p className="text-xs text-slate-500 mt-1">
              Kelola data identitas siswa, kelas, NIS/NISN, serta riwayat penempatan industri.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowImportModal(true)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" /> Import Massal (CSV)
            </button>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Tambah Siswa Baru
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, NIS, atau email..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition"
            />
          </form>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-slate-700"
            >
              <option value="">Semua Kelas</option>
              <option value="XII RPL 1">XII RPL 1</option>
              <option value="XII RPL 2">XII RPL 2</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-bold text-slate-700 cursor-pointer"
            >
              <option value="asc">Urutkan: A - Z</option>
              <option value="desc">Urutkan: Z - A</option>
            </select>
          </div>
        </div>

        {/* Selected Action Bar */}
        {selectedIds.length > 0 && (
          <div className="bg-indigo-900 text-white p-3.5 rounded-2xl flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="flex items-center gap-2 text-xs font-bold pl-2">
              <span className="w-6 h-6 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[11px] font-black">
                {selectedIds.length}
              </span>
              <span>Siswa Terpilih</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedIds([])}
                className="px-3 py-1.5 bg-indigo-800 hover:bg-indigo-700 text-indigo-200 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Batal Pilihan
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus {selectedIds.length} Siswa Terpilih
              </button>
            </div>
          </div>
        )}

        {/* Students Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[11px] border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5 w-10 text-center">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      checked={students.length > 0 && selectedIds.length === students.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIds(students.map((s) => s.id));
                        } else {
                          setSelectedIds([]);
                        }
                      }}
                    />
                  </th>
                  <th className="px-6 py-3.5">Identitas Siswa</th>
                  <th className="px-6 py-3.5">NIS / NISN</th>
                  <th className="px-6 py-3.5">Kelas & Jurusan</th>
                  <th className="px-6 py-3.5">Status PKL</th>
                  <th className="px-6 py-3.5">Tempat PKL Aktif</th>
                  <th className="px-6 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-500" />
                      Memuat data siswa...
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                      Tidak ada data siswa yang ditemukan.
                    </td>
                  </tr>
                ) : (
                  [...students]
                    .sort((a, b) => {
                      const nameA = (a.user?.name || '').toLowerCase();
                      const nameB = (b.user?.name || '').toLowerCase();
                      return sortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
                    })
                    .map((s) => {
                    const activePlacement = s.placements?.find((p: any) => p.status === 'BERJALAN');
                    return (
                      <tr key={s.id} className={`transition ${selectedIds.includes(s.id) ? 'bg-indigo-50/50' : 'hover:bg-slate-50/80'}`}>
                        <td className="px-4 py-4 text-center">
                          <input
                            type="checkbox"
                            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                            checked={selectedIds.includes(s.id)}
                            onChange={() => {
                              setSelectedIds((prev) =>
                                prev.includes(s.id) ? prev.filter((id) => id !== s.id) : [...prev, s.id]
                              );
                            }}
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                              {s.user.name.charAt(0)}
                            </div>
                            <div>
                              <div className="font-bold text-slate-800">{s.user.name}</div>
                              <div className="text-[11px] text-slate-400">{s.user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-mono text-slate-700">{s.nis}</span>
                          <span className="text-[10px] text-slate-400 block font-mono">{s.nisn}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-bold text-slate-700">{s.className}</span>
                          <span className="text-[11px] text-slate-400 block">{s.major}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            s.status === 'PKL' ? 'bg-indigo-100 text-indigo-800' :
                            s.status === 'SELESAI' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {activePlacement ? (
                            <div>
                              <div className="font-bold text-slate-800">{activePlacement.company.name}</div>
                              <div className="text-[10px] text-slate-400">{activePlacement.division || 'Divisi Software'}</div>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">Belum Ditempatkan</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            onClick={() => handleOpenEdit(s)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                            title="Edit Data"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(s.id, s.user.name)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Hapus Data"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Form Tambah / Edit */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-800 text-base">
                  {isEditing ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    placeholder="Nama lengkap siswa"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">NIS</label>
                    <input
                      type="text"
                      required
                      value={formData.nis}
                      onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="contoh: 21001"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">NISN</label>
                    <input
                      type="text"
                      required
                      value={formData.nisn}
                      onChange={(e) => setFormData({ ...formData, nisn: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="contoh: 0061234501"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Sekolah</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="email@siswa.smk.sch.id"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp / HP</label>
                    <input
                      type="text"
                      value={formData.contact}
                      onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="08123456789"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Kelas</label>
                    <select
                      value={formData.className}
                      onChange={(e) => setFormData({ ...formData, className: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    >
                      <option value="XII RPL 1">XII RPL 1</option>
                      <option value="XII RPL 2">XII RPL 2</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    >
                      <option value="AKTIF">AKTIF</option>
                      <option value="PKL">PKL</option>
                      <option value="SELESAI">SELESAI</option>
                    </select>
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
                    {isEditing ? 'Simpan Perubahan' : 'Tambahkan Siswa'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <CsvImportModal
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          title="Import Massal Data Siswa PKL"
          entityName="Siswa"
          fields={[
            { key: 'name', label: 'Nama Lengkap', required: true },
            { key: 'nis', label: 'NIS', required: true },
            { key: 'nisn', label: 'NISN' },
            { key: 'email', label: 'Email' },
            { key: 'className', label: 'Kelas' },
            { key: 'major', label: 'Jurusan' },
            { key: 'contact', label: 'No HP' },
            { key: 'address', label: 'Alamat' },
          ]}
          sampleData={[
            {
              name: 'Ahmad Fauzi',
              nis: '21001',
              nisn: '0051234567',
              email: 'ahmad@siswa.smk.sch.id',
              className: 'XII RPL 1',
              major: 'Rekayasa Perangkat Lunak',
              contact: '081234567890',
              address: 'Jl. Merdeka No. 10',
            },
            {
              name: 'Siti Nurhaliza',
              nis: '21002',
              nisn: '0051234568',
              email: 'siti@siswa.smk.sch.id',
              className: 'XII RPL 1',
              major: 'Rekayasa Perangkat Lunak',
              contact: '081298765432',
              address: 'Jl. Pemuda No. 45',
            },
          ]}
          onImport={(items) => api.post('/students/bulk-import', { items })}
          onSuccess={() => {
            setShowImportModal(false);
            loadStudents();
          }}
        />
      </div>
    </DashboardLayout>
  );
}
