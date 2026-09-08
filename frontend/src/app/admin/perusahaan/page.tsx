'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import { Search, Plus, Trash2, Edit, Building2, UserPlus, X, Loader2, MapPin, Mail, Phone, FileSpreadsheet } from 'lucide-react';
import { CsvImportModal } from '@/components/common/CsvImportModal';

export default function AdminPerusahaanPage() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  
  // Company Modal State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Mentor Modal State
  const [showMentorModal, setShowMentorModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<any>(null);

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Apakah Anda yakin ingin menghapus ${selectedIds.length} perusahaan yang dipilih?`)) {
      const res = await api.post('/companies/bulk-delete', { ids: selectedIds });
      if (res.success) {
        setSelectedIds([]);
        loadCompanies();
      } else {
        alert(res.message || 'Gagal menghapus perusahaan massal.');
      }
    }
  };

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    sector: 'Software & Web Development',
    picName: '',
    contact: '',
    email: '',
    quota: 5,
    statusCooperation: 'AKTIF',
    checkInTime: '08:00',
    lateTolerance: '08:15',
    checkOutTime: '16:00',
  });

  const [mentorData, setMentorData] = useState({
    name: '',
    email: '',
    username: '',
    password: '',
    position: 'Senior Software Engineer / Mentor Lapangan',
    contact: '',
  });

  const loadCompanies = async () => {
    setLoading(true);
    const res = await api.get(`/companies?search=${encodeURIComponent(search)}`);
    if (res.success && res.data) {
      setCompanies(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadCompanies();
  };

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedId(null);
    setFormData({
      name: '',
      address: '',
      sector: 'Software & Web Development',
      picName: '',
      contact: '',
      email: '',
      quota: 5,
      statusCooperation: 'AKTIF',
      checkInTime: '08:00',
      lateTolerance: '08:15',
      checkOutTime: '16:00',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (c: any) => {
    setIsEditing(true);
    setSelectedId(c.id);
    setFormData({
      name: c.name,
      address: c.address,
      sector: c.sector,
      picName: c.picName,
      contact: c.contact,
      email: c.email,
      quota: c.quota,
      statusCooperation: c.statusCooperation,
      checkInTime: c.checkInTime || '08:00',
      lateTolerance: c.lateTolerance || '08:15',
      checkOutTime: c.checkOutTime || '16:00',
    });
    setShowModal(true);
  };

  const handleOpenMentorModal = (c: any) => {
    setSelectedCompany(c);
    setMentorData({
      name: '',
      email: '',
      username: '',
      password: '',
      position: 'Senior Software Engineer / Mentor Lapangan',
      contact: '',
    });
    setShowMentorModal(true);
  };

  const handleSubmitCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    let res;
    if (isEditing && selectedId) {
      res = await api.put(`/companies/${selectedId}`, formData);
    } else {
      res = await api.post('/companies', formData);
    }

    if (res.success) {
      setShowModal(false);
      loadCompanies();
    } else {
      setMessage(res.message || 'Gagal menyimpan data perusahaan.');
    }
    setSubmitting(false);
  };

  const handleSubmitMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    const res = await api.post('/companies/supervisors', {
      companyId: selectedCompany.id,
      ...mentorData,
    });

    if (res.success) {
      setShowMentorModal(false);
      loadCompanies();
    } else {
      setMessage(res.message || 'Gagal menambahkan pembimbing industri.');
    }
    setSubmitting(false);
  };

  const handleDeleteCompany = async (id: number, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus perusahaan ${name}?`)) {
      const res = await api.delete(`/companies/${id}`);
      if (res.success) {
        loadCompanies();
      } else {
        alert(res.message || 'Gagal menghapus perusahaan.');
      }
    }
  };

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Data Perusahaan (DUDI) Mitra</h1>
            <p className="text-xs text-slate-500 mt-1">
              Kelola daftar industri/perusahaan rekanan PKL, kuota siswa, status kerja sama, dan akun mentor lapangan.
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
              <Plus className="w-4 h-4" /> Tambah Perusahaan Mitra
            </button>
          </div>
        </div>

        {/* Search Bar & Select All */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama perusahaan atau PIC..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition"
            />
          </form>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {companies.length > 0 && (
              <label className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100 transition">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  checked={selectedIds.length === companies.length}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedIds(companies.map((c) => c.id));
                    } else {
                      setSelectedIds([]);
                    }
                  }}
                />
                <span>Pilih Semua ({companies.length})</span>
              </label>
            )}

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
              <span>Perusahaan Terpilih</span>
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
                <Trash2 className="w-3.5 h-3.5" /> Hapus {selectedIds.length} Perusahaan Terpilih
              </button>
            </div>
          </div>
        )}

        {/* Companies Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {loading ? (
            <div className="col-span-full py-12 text-center text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
              Memuat data perusahaan mitra...
            </div>
          ) : companies.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-400">
              Belum ada data perusahaan.
            </div>
          ) : (
            [...companies]
              .sort((a, b) => {
                const nameA = (a.name || '').toLowerCase();
                const nameB = (b.name || '').toLowerCase();
                return sortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
              })
              .map((c) => (
              <div key={c.id} className={`rounded-2xl border p-5 shadow-sm flex flex-col justify-between transition ${selectedIds.includes(c.id) ? 'bg-indigo-50/50 border-indigo-300 ring-2 ring-indigo-500/20' : 'bg-white border-slate-200 hover:border-indigo-200'}`}>
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer mt-0.5"
                        checked={selectedIds.includes(c.id)}
                        onChange={() => {
                          setSelectedIds((prev) =>
                            prev.includes(c.id) ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                          );
                        }}
                      />
                      <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm leading-tight">{c.name}</h3>
                        <span className="text-[11px] font-medium text-slate-500">{c.sector}</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {c.statusCooperation}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{c.address}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{c.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{c.contact} (PIC: {c.picName})</span>
                    </div>
                  </div>

                  {/* Supervisors / Mentors */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold text-slate-700">Pembimbing Industri (Mentor)</span>
                      <button
                        onClick={() => handleOpenMentorModal(c)}
                        className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                      >
                        <UserPlus className="w-3 h-3" /> + Akun Mentor
                      </button>
                    </div>
                    {c.supervisors && c.supervisors.length > 0 ? (
                      <div className="space-y-1.5">
                        {c.supervisors.map((s: any) => (
                          <div key={s.id} className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                            <div className="font-bold text-slate-800">{s.user.name}</div>
                            <div className="text-[10px] text-slate-500">{s.position || 'Mentor Lapangan'} • {s.user.email}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400 italic">Belum ada akun pembimbing industri.</p>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] font-semibold text-slate-500">
                    Kuota: <b className="text-slate-800">{c.placements?.length || 0} / {c.quota} Siswa</b>
                  </span>
                  <div className="space-x-1">
                    <button
                      onClick={() => handleOpenEdit(c)}
                      className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCompany(c.id, c.name)}
                      className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal Tambah / Edit Perusahaan */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-800 text-base">
                  {isEditing ? 'Edit Perusahaan Mitra' : 'Tambah Perusahaan Mitra'}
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

              <form onSubmit={handleSubmitCompany} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Perusahaan / DUDI</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    placeholder="contoh: PT Telkom Indonesia"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Bidang Industri</label>
                    <input
                      type="text"
                      required
                      value={formData.sector}
                      onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="Telekomunikasi / Software"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Kuota Siswa PKL</label>
                    <input
                      type="number"
                      required
                      value={formData.quota}
                      onChange={(e) => setFormData({ ...formData, quota: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat Lengkap</label>
                  <textarea
                    required
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    placeholder="Alamat kantor..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nama PIC Perusahaan</label>
                    <input
                      type="text"
                      required
                      value={formData.picName}
                      onChange={(e) => setFormData({ ...formData, picName: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="Nama HR / PIC"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Kontak Telepon / WA</label>
                    <input
                      type="text"
                      required
                      value={formData.contact}
                      onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="022-123456"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Resmi Perusahaan</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    placeholder="career@perusahaan.co.id"
                  />
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                    ⏰ Jam Operasional Presensi DUDI
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Jam Masuk</label>
                      <input
                        type="time"
                        value={formData.checkInTime}
                        onChange={(e) => setFormData({ ...formData, checkInTime: e.target.value })}
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-amber-600 mb-1">Toleransi Late</label>
                      <input
                        type="time"
                        value={formData.lateTolerance}
                        onChange={(e) => setFormData({ ...formData, lateTolerance: e.target.value })}
                        className="w-full px-2 py-1 text-xs border border-amber-300 rounded-lg bg-amber-50/50 text-amber-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Jam Pulang</label>
                      <input
                        type="time"
                        value={formData.checkOutTime}
                        onChange={(e) => setFormData({ ...formData, checkOutTime: e.target.value })}
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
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
                    {isEditing ? 'Simpan Perubahan' : 'Tambahkan Perusahaan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Tambah Mentor / Supervisor DUDI */}
        {showMentorModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Tambah Akun Pembimbing Industri</h3>
                  <p className="text-[11px] text-slate-500">Perusahaan: <b>{selectedCompany?.name}</b></p>
                </div>
                <button onClick={() => setShowMentorModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {message && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 text-xs rounded-xl">
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmitMentor} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Pembimbing / Mentor</label>
                  <input
                    type="text"
                    required
                    value={mentorData.name}
                    onChange={(e) => setMentorData({ ...mentorData, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    placeholder="contoh: Rian Pratama, S.T."
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Login</label>
                    <input
                      type="email"
                      required
                      value={mentorData.email}
                      onChange={(e) => setMentorData({ ...mentorData, email: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="rian@telkom.co.id"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
                    <input
                      type="text"
                      value={mentorData.username}
                      onChange={(e) => setMentorData({ ...mentorData, username: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="mentorian"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Password Default</label>
                    <input
                      type="password"
                      value={mentorData.password}
                      onChange={(e) => setMentorData({ ...mentorData, password: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="Default: dudi123"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">No. Kontak / WA</label>
                    <input
                      type="text"
                      value={mentorData.contact}
                      onChange={(e) => setMentorData({ ...mentorData, contact: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="08123456789"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Posisi / Jabatan di Perusahaan</label>
                  <input
                    type="text"
                    value={mentorData.position}
                    onChange={(e) => setMentorData({ ...mentorData, position: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    placeholder="Senior Software Engineer & Team Lead"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowMentorModal(false)}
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
                    Buat Akun Mentor
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <CsvImportModal
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          title="Import Massal Data Mitra Perusahaan (DUDI)"
          entityName="Mitra Perusahaan"
          fields={[
            { key: 'name', label: 'Nama Perusahaan', required: true },
            { key: 'sector', label: 'Bidang Industri' },
            { key: 'picName', label: 'Nama Kontak / HRD' },
            { key: 'email', label: 'Email' },
            { key: 'contact', label: 'No Telepon' },
            { key: 'address', label: 'Alamat Kantor' },
            { key: 'quota', label: 'Kuota Siswa' },
          ]}
          sampleData={[
            {
              name: 'PT Teknologi Kreatif Nusantara',
              sector: 'Software & Cloud Engineering',
              picName: 'Budi Santoso, S.T.',
              email: 'hrd@teknologikreatif.co.id',
              contact: '021-5551234',
              address: 'Gedung Cyber Tower Lt. 8, Jakarta Selatan',
              quota: '10',
            },
            {
              name: 'CV Inovasi Software Indonesia',
              sector: 'Mobile & Web Development',
              picName: 'Maya Indah',
              email: 'contact@inovasisoftware.com',
              contact: '022-7778899',
              address: 'Jl. Ir. H. Juanda No. 120, Bandung',
              quota: '6',
            },
          ]}
          onImport={(items) => api.post('/companies/bulk-import', { items })}
          onSuccess={() => {
            setShowImportModal(false);
            loadCompanies();
          }}
        />
      </div>
    </DashboardLayout>
  );
}
