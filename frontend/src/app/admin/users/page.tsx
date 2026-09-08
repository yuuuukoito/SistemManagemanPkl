'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import {
  UserCog,
  Search,
  Plus,
  KeyRound,
  Shield,
  Trash2,
  CheckCircle2,
  XCircle,
  X,
  Loader2,
  User,
  GraduationCap,
  Building2,
} from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Reset Password Modal
  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newPassword, setNewPassword] = useState('');
  const [submittingReset, setSubmittingReset] = useState(false);

  // Add User Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    username: '',
    password: '',
    role: 'ADMIN_PKL',
    phone: '',
  });
  const [submittingAdd, setSubmittingAdd] = useState(false);
  const [message, setMessage] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    let query = `?search=${encodeURIComponent(search)}`;
    if (filterRole) query += `&role=${encodeURIComponent(filterRole)}`;

    const res = await api.get(`/users${query}`);
    if (res.success && res.data) {
      setUsers(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadUsers();
  }, [filterRole]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadUsers();
  };

  const handleToggleStatus = async (user: any) => {
    const res = await api.patch(`/users/${user.id}/toggle-status`, {});
    if (res.success) {
      loadUsers();
    }
  };

  const handleOpenReset = (u: any) => {
    setSelectedUser(u);
    const defaultPassword =
      u.role === 'STUDENT'
        ? 'siswa123'
        : u.role === 'TEACHER'
        ? 'guru123'
        : u.role === 'COMPANY_SUPERVISOR'
        ? 'dudi123'
        : 'admin123';
    setNewPassword(defaultPassword);
    setShowResetModal(true);
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmittingReset(true);

    const res = await api.put(`/users/${selectedUser.id}/reset-password`, { newPassword });
    if (res.success) {
      setShowResetModal(false);
      alert(res.message || `Password untuk ${selectedUser.name} berhasil direset.`);
    } else {
      alert(res.message || 'Gagal mereset password.');
    }
    setSubmittingReset(false);
  };

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      email: '',
      username: '',
      password: 'admin123',
      role: 'ADMIN_PKL',
      phone: '',
    });
    setMessage('');
    setShowAddModal(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingAdd(true);
    setMessage('');

    const res = await api.post('/users', formData);
    if (res.success) {
      setShowAddModal(false);
      loadUsers();
    } else {
      setMessage(res.message || 'Gagal menambahkan pengguna.');
    }
    setSubmittingAdd(false);
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`Hapus pengguna ${name}? Semua data profil terkait akan dihapus.`)) {
      const res = await api.delete(`/users/${id}`);
      if (res.success) {
        loadUsers();
      }
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">Super Admin</span>;
      case 'ADMIN_PKL':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">Admin PKL</span>;
      case 'TEACHER':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Guru Pembimbing</span>;
      case 'COMPANY_SUPERVISOR':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Mentor DUDI</span>;
      case 'STUDENT':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">Siswa PKL</span>;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Manajemen Akun & Hak Akses</h1>
            <p className="text-xs text-slate-500 mt-1">
              Kelola seluruh akun pengguna terdaftar, atur status aktif/non-aktif, dan reset kata sandi instan.
            </p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tambah Akun Pengguna / Admin
          </button>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, email, atau username..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition"
            />
          </form>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-slate-700"
            >
              <option value="">Semua Peran (Role)</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="ADMIN_PKL">Admin PKL</option>
              <option value="TEACHER">Guru Pembimbing</option>
              <option value="COMPANY_SUPERVISOR">Mentor DUDI</option>
              <option value="STUDENT">Siswa PKL</option>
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

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[11px] border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Nama Pengguna</th>
                  <th className="px-6 py-3.5">Username / Email</th>
                  <th className="px-6 py-3.5">Peran (Role)</th>
                  <th className="px-6 py-3.5">Status Akun</th>
                  <th className="px-6 py-3.5">No. Kontak</th>
                  <th className="px-6 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-500" />
                      Memuat akun...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                      Tidak ada akun pengguna yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  [...users]
                    .sort((a, b) => {
                      const nameA = (a.name || '').toLowerCase();
                      const nameB = (b.name || '').toLowerCase();
                      return sortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
                    })
                    .map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs">
                            {u.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800">{u.name}</div>
                            <div className="text-[10px] text-slate-400">
                              Dibuat: {new Date(u.createdAt).toLocaleDateString('id-ID')}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-slate-700 font-bold">@{u.username}</span>
                        <span className="text-[11px] text-slate-400 block">{u.email}</span>
                      </td>
                      <td className="px-6 py-4">{getRoleBadge(u.role)}</td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleToggleStatus(u)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 cursor-pointer transition ${
                            u.isActive
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                          }`}
                        >
                          {u.isActive ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          {u.isActive ? 'Aktif' : 'Non-Aktif'}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{u.phone || '-'}</td>
                      <td className="px-6 py-4 text-right space-x-1">
                        <button
                          onClick={() => handleOpenReset(u)}
                          className="px-2.5 py-1 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg inline-flex items-center gap-1 transition cursor-pointer"
                          title="Reset Password"
                        >
                          <KeyRound className="w-3.5 h-3.5" /> Reset PW
                        </button>
                        <button
                          onClick={() => handleDelete(u.id, u.name)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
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

        {/* Modal Reset Password */}
        {showResetModal && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-800 text-base">Reset Password Pengguna</h3>
                <button onClick={() => setShowResetModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-amber-900 text-xs space-y-1">
                <div>
                  Anda sedang mereset kata sandi untuk akun: <b>{selectedUser.name}</b> ({selectedUser.email}).
                </div>
                <div className="text-[11px] text-amber-800">
                  Password bawaan role <b>{selectedUser.role}</b> adalah{' '}
                  <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono font-bold">
                    {selectedUser.role === 'STUDENT'
                      ? 'siswa123'
                      : selectedUser.role === 'TEACHER'
                      ? 'guru123'
                      : selectedUser.role === 'COMPANY_SUPERVISOR'
                      ? 'dudi123'
                      : 'admin123'}
                  </code>
                </div>
              </div>

              <form onSubmit={handleResetSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password Baru</label>
                  <input
                    type="text"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    placeholder="Masukkan password baru"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowResetModal(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReset}
                    className="px-4 py-2 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition flex items-center gap-1.5"
                  >
                    {submittingReset && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Simpan Password Baru
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Tambah Admin */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-800 text-base">Tambah Akun Administrator</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {message && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 text-xs rounded-xl">
                  {message}
                </div>
              )}

              <form onSubmit={handleAddSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                    placeholder="Nama lengkap..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="admin@smk.sch.id"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
                    <input
                      type="text"
                      required
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500"
                      placeholder="admin2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Password Awal</label>
                    <input
                      type="text"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500 font-mono"
                      placeholder="Default sesuai role"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Peran (Role)</label>
                    <select
                      value={formData.role}
                      onChange={(e) => {
                        const selectedRole = e.target.value;
                        const defaultPass = selectedRole === 'STUDENT' ? 'siswa123' :
                                            selectedRole === 'TEACHER' ? 'guru123' :
                                            selectedRole === 'COMPANY_SUPERVISOR' ? 'dudi123' : 'admin123';
                        setFormData({ ...formData, role: selectedRole, password: defaultPass });
                      }}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500 font-bold"
                    >
                      <option value="ADMIN_PKL">Admin PKL</option>
                      <option value="SUPER_ADMIN">Super Admin</option>
                      <option value="TEACHER">Guru Pembimbing</option>
                      <option value="STUDENT">Siswa</option>
                      <option value="COMPANY_SUPERVISOR">Mentor DUDI</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submittingAdd}
                    className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition flex items-center gap-1.5"
                  >
                    {submittingAdd && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Buat Akun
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
