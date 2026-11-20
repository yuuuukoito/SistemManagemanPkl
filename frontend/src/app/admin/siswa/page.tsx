'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  Search,
  Plus,
  Trash2,
  Edit,
  CheckCircle2,
  User,
  Phone,
  MapPin,
  X,
  Loader2,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { CsvImportModal } from '@/components/common/CsvImportModal';
import { useToast } from '@/lib/toastContext';

export default function AdminSiswaPage() {
  const { showToast } = useToast();
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [availableClasses, setAvailableClasses] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 32;

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    nis: '',
    nisn: '',
    className: 'XII RPL 1',
    major: 'Rekayasa Perangkat Lunak',
    contact: '',
    address: '',
    status: 'AKTIF',
  });

  const loadClasses = async () => {
    try {
      const res = await api.get('/students/classes');
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        setAvailableClasses(res.data);
      }
    } catch (err) {
      console.error('Failed to load classes:', err);
    }
  };

  const loadStudents = async () => {
    setLoading(true);
    let query = `?search=${encodeURIComponent(search)}`;
    if (filterClass) query += `&className=${encodeURIComponent(filterClass)}`;

    const res = await api.get(`/students${query}`);
    if (res.success && Array.isArray(res.data)) {
      setStudents(res.data);
    } else {
      setStudents([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadClasses();
  }, []);

  useEffect(() => {
    loadStudents();
  }, [filterClass, filterStatus]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterClass, filterStatus, sortOrder]);

  // Dynamic distinct classes combined from DB master and loaded students
  const classOptions = Array.from(
    new Set([
      ...availableClasses,
      ...students.map((s) => s.className?.trim()).filter(Boolean),
    ])
  ).sort();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadStudents();
  };

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedId(null);
    const defaultClass = classOptions.length > 0 ? classOptions[0] : 'XII RPL 1';
    setFormData({
      name: '',
      nis: '',
      nisn: '',
      className: defaultClass,
      major: defaultClass.toUpperCase().includes('TKJ')
        ? 'Teknik Komputer & Jaringan'
        : 'Rekayasa Perangkat Lunak',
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
      name: s.user?.name || '',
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
      showToast('success', isEditing ? 'Data siswa berhasil diperbarui!' : 'Data siswa baru berhasil ditambahkan!');
      loadStudents();
      loadClasses();
    } else {
      showToast('error', res.message || 'Terjadi kesalahan saat menyimpan data.');
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data siswa ${name}?`)) {
      const res = await api.delete(`/students/${id}`);
      if (res.success) {
        showToast('success', `Data siswa ${name} berhasil dihapus.`);
        loadStudents();
        loadClasses();
      } else {
        showToast('error', res.message || 'Gagal menghapus data siswa.');
      }
    }
  };

  const filteredStudents = students.filter((s) => {
    if (search) {
      const q = search.toLowerCase();
      const matchName = s.user?.name?.toLowerCase().includes(q);
      const matchNis = s.nis?.includes(q) || s.nisn?.includes(q);
      if (!matchName && !matchNis) return false;
    }
    if (filterStatus) {
      if (filterStatus === 'AKTIF' && s.status !== 'AKTIF PKL' && s.status !== 'PKL') return false;
      if (filterStatus === 'BELUM' && s.status !== 'Belum Ditempatkan') return false;
    }
    return true;
  });

  // Sort students alphabetically A-Z or Z-A
  const sortedStudents = [...filteredStudents].sort((a, b) => {
    const nameA = (a.user?.name || '').trim().toLowerCase();
    const nameB = (b.user?.name || '').trim().toLowerCase();
    return sortOrder === 'asc'
      ? nameA.localeCompare(nameB, 'id', { sensitivity: 'base' })
      : nameB.localeCompare(nameA, 'id', { sensitivity: 'base' });
  });

  // 32 items per page pagination
  const totalPages = Math.ceil(sortedStudents.length / ITEMS_PER_PAGE) || 1;
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, sortedStudents.length);
  const paginatedStudents = sortedStudents.slice(startIndex, endIndex);

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        {/* Title & Action Buttons matching Page 31 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Data Siswa</h1>
          </div>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
            <button
              onClick={() => setShowImportModal(true)}
              className="flex-1 sm:flex-none justify-center px-3.5 py-2.5 bg-[#064E3B] hover:bg-[#043E2F] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95 whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Import CSV</span>
            </button>
            <button
              onClick={handleOpenAdd}
              className="flex-1 sm:flex-none justify-center px-3.5 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 cursor-pointer active:scale-95 whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>+ Tambah Siswa</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Bar matching Page 31 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama siswa atau NIS/NISN..."
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
            />
          </form>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="flex-1 sm:flex-none px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold text-slate-700 cursor-pointer"
            >
              <option value="">Semua Status</option>
              <option value="AKTIF">Aktif PKL</option>
              <option value="BELUM">Belum Ditempatkan</option>
            </select>

            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="flex-1 sm:flex-none px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold text-slate-700 cursor-pointer"
            >
              <option value="">Semua Kelas</option>
              {classOptions.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="flex-1 sm:flex-none px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold text-slate-700 cursor-pointer"
            >
              <option value="asc">Urutkan: A - Z</option>
              <option value="desc">Urutkan: Z - A</option>
            </select>
          </div>
        </div>

        {/* Students Table matching Page 31 */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 min-w-[780px]">
              <thead className="bg-slate-50/80 text-slate-700 uppercase font-black text-[10px] tracking-wider border-b border-slate-200 whitespace-nowrap">
                <tr>
                  <th className="px-4 py-4 w-10 text-center">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600 cursor-pointer accent-[#00695C]"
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
                  <th className="px-6 py-4">IDENTITAS SISWA</th>
                  <th className="px-6 py-4">NIS / NISN</th>
                  <th className="px-6 py-4">KELAS & JURUSAN</th>
                  <th className="px-6 py-4">STATUS PKL</th>
                  <th className="px-6 py-4">TEMPAT PKL AKTIF</th>
                  <th className="px-6 py-4 text-center">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-teal-600" />
                      Memuat master data siswa...
                    </td>
                  </tr>
                ) : paginatedStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                      Tidak ada data siswa yang cocok dengan filter pencarian.
                    </td>
                  </tr>
                ) : (
                  paginatedStudents.map((s, index) => {
                    const isPlaced = s.status === 'AKTIF PKL' || s.companyName;
                    const initial = s.user?.name ? s.user.name.charAt(0) : 'S';
                    const avatarBg = index % 3 === 0 ? 'bg-teal-800' : index % 3 === 1 ? 'bg-sky-700' : 'bg-amber-700';

                    return (
                      <tr
                        key={s.id}
                        className={`transition ${selectedIds.includes(s.id) ? 'bg-teal-50/40' : 'hover:bg-slate-50/80'}`}
                      >
                        <td className="px-4 py-4 text-center">
                          <input
                            type="checkbox"
                            className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600 cursor-pointer accent-[#00695C]"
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
                            <div className={`w-8 h-8 rounded-full ${avatarBg} text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs`}>
                              {initial}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">{s.user.name}</div>
                              <div className="text-[11px] text-slate-400">NIS: {s.nis} • {s.className}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-mono font-bold text-slate-800">{s.nis}</span>
                          <span className="text-[10px] text-slate-400 block font-mono">{s.nisn}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-bold text-slate-800">{s.className}</span>
                          <span className="text-[11px] text-slate-400 block">{s.major}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {isPlaced ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E6F4EA] text-[#00695C] border border-emerald-200 whitespace-nowrap shrink-0 select-none">
                              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                              <span>AKTIF PKL</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap shrink-0 select-none">
                              <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
                              <span>Belum Ditempatkan</span>
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {isPlaced ? (
                            <div>
                              <p className="font-bold text-slate-900">{s.companyName || 'PT Telkom Indonesia'}</p>
                              <p className="text-[10px] text-slate-400">
                                {s.division || 'Divisi IoT & Network'} • Mentor: {s.mentorName || 'Hendra W.'}
                              </p>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">Belum Ditempatkan</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center space-x-2">
                          <button
                            onClick={() => handleOpenEdit(s)}
                            className="p-1.5 text-slate-400 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition cursor-pointer"
                            title="Edit Data"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(s.id, s.user.name)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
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

          {/* Bottom Pagination */}
          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Menampilkan{' '}
              <b className="text-slate-800">
                {sortedStudents.length > 0 ? `${startIndex + 1} - ${endIndex}` : '0'}
              </b>{' '}
              dari <b className="text-slate-800">{sortedStudents.length}</b> data siswa PKL terdaftar
              {sortedStudents.length < students.length && (
                <span className="text-slate-400"> (total keseluruhan: {students.length})</span>
              )}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeCurrentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                  title="Halaman Sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`w-8 h-8 rounded-xl font-bold text-xs transition cursor-pointer flex items-center justify-center ${
                        safeCurrentPage === page
                          ? 'bg-[#00695C] text-white shadow-xs'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={safeCurrentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                  title="Halaman Selanjutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Modal Form Tambah / Edit */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-black text-slate-900 text-base">
                  {isEditing ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600"
                    placeholder="Nama lengkap siswa"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">NIS</label>
                    <input
                      type="text"
                      required
                      value={formData.nis}
                      onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600"
                      placeholder="21001"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">NISN</label>
                    <input
                      type="text"
                      required
                      value={formData.nisn}
                      onChange={(e) => setFormData({ ...formData, nisn: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600"
                      placeholder="0068492011"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Kelas
                    </label>
                    <input
                      type="text"
                      list="classDatalistOptions"
                      value={formData.className}
                      onChange={(e) => {
                        const val = e.target.value;
                        let inferredMajor = formData.major;
                        if (val.toUpperCase().includes('RPL')) inferredMajor = 'Rekayasa Perangkat Lunak';
                        else if (val.toUpperCase().includes('TKJ')) inferredMajor = 'Teknik Komputer & Jaringan';
                        else if (val.toUpperCase().includes('DKV')) inferredMajor = 'Desain Komunikasi Visual';
                        else if (val.toUpperCase().includes('TBSM')) inferredMajor = 'Teknik & Bisnis Sepeda Motor';
                        else if (val.toUpperCase().includes('AKL')) inferredMajor = 'Akuntansi Keuangan Lembaga';
                        setFormData({ ...formData, className: val, major: inferredMajor });
                      }}
                      placeholder="Pilih atau ketik kelas..."
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold text-slate-800"
                      required
                    />
                    <datalist id="classDatalistOptions">
                      {classOptions.map((cls) => (
                        <option key={cls} value={cls} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Jurusan / Keahlian</label>
                    <input
                      type="text"
                      value={formData.major}
                      onChange={(e) => setFormData({ ...formData, major: e.target.value })}
                      placeholder="Jurusan / Keahlian"
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold text-slate-800"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold"
                    >
                      <option value="AKTIF">Aktif PKL</option>
                      <option value="BELUM">Belum Ditempatkan</option>
                      <option value="SELESAI">Selesai PKL</option>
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
                    className="px-5 py-2 text-xs font-bold bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl transition flex items-center gap-1.5 shadow-sm cursor-pointer"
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
            { key: 'className', label: 'Kelas' },
            { key: 'major', label: 'Jurusan' },
          ]}
          sampleData={[
            {
              name: 'Ahmad Pratama',
              nis: '21001',
              nisn: '0068492011',
              className: 'XII TKJ 1',
              major: 'Teknik Komputer & Jaringan',
            },
          ]}
          onImport={(items) => api.post('/students/bulk-import', { items })}
          onSuccess={() => {
            setShowImportModal(false);
            loadStudents();
            loadClasses();
          }}
        />
      </div>
    </DashboardLayout>
  );
}
