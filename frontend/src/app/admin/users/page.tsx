'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import { useToast } from '@/lib/toastContext';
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
  ChevronLeft,
  ChevronRight,
  Smartphone,
  Laptop,
  Edit,
} from 'lucide-react';

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'STUDENT' | 'TEACHER' | 'MENTOR' | 'ADMIN'>('ALL');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 32;

  // Reset Password Modal
  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newPassword, setNewPassword] = useState('');
  const [submittingReset, setSubmittingReset] = useState(false);

  // Add User Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'ADMIN_PKL',
    phone: '',
  });
  const [submittingAdd, setSubmittingAdd] = useState(false);

  // Edit User Modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    role: 'ADMIN_PKL',
    isActive: true,
  });
  const [submittingEdit, setSubmittingEdit] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    const res = await api.get('/users');
    if (res.success && Array.isArray(res.data)) {
      setUsers(res.data);
    } else {
      setUsers([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, roleFilter, sortOrder]);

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
      showToast('success', res.message || `Password untuk ${selectedUser.name} berhasil direset.`);
    } else {
      showToast('error', res.message || 'Gagal mereset password.');
    }
    setSubmittingReset(false);
  };

  const handleOpenEdit = (u: any) => {
    setEditingUser(u);
    setEditFormData({
      name: u.name || '',
      username: u.username || '',
      email: u.email || '',
      phone: u.phone || '',
      role: u.role || 'ADMIN_PKL',
      isActive: u.isActive ?? true,
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSubmittingEdit(true);
    try {
      const res = await api.put(`/users/${editingUser.id}`, editFormData);
      if (res.success) {
        showToast('success', res.message || 'Data pengguna berhasil diperbarui.');
        setShowEditModal(false);
        loadUsers();
      } else {
        showToast('error', res.message || 'Gagal memperbarui pengguna.');
      }
    } catch (err: any) {
      showToast('error', 'Terjadi kesalahan sistem saat memperbarui pengguna.');
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingAdd(true);
    try {
      const res = await api.post('/users', formData);
      if (res.success) {
        showToast('success', res.message || 'Akun baru berhasil ditambahkan.');
        setShowAddModal(false);
        setFormData({
          name: '',
          username: '',
          email: '',
          password: '',
          role: 'ADMIN_PKL',
          phone: '',
        });
        loadUsers();
      } else {
        showToast('error', res.message || 'Gagal menambahkan akun.');
      }
    } catch (err: any) {
      showToast('error', 'Terjadi kesalahan saat menambahkan akun.');
    } finally {
      setSubmittingAdd(false);
    }
  };

  const handleDeleteUser = async (u: any) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus permanen akun "${u.name}" (@${u.username})?`)) return;
    try {
      const res = await api.delete(`/users/${u.id}`);
      if (res.success) {
        showToast('success', res.message || 'Akun berhasil dihapus.');
        loadUsers();
      } else {
        showToast('error', res.message || 'Gagal menghapus akun.');
      }
    } catch (err: any) {
      showToast('error', 'Terjadi kesalahan sistem saat menghapus akun.');
    }
  };

  const handleToggleStatus = async (u: any) => {
    try {
      const res = await api.patch(`/users/${u.id}/toggle-status`, {});
      if (res.success) {
        showToast('success', res.message || 'Status akun berhasil diperbarui.');
        loadUsers();
      } else {
        showToast('error', res.message || 'Gagal mengubah status akun.');
      }
    } catch (err: any) {
      showToast('error', 'Terjadi kesalahan sistem.');
    }
  };


  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 text-white">
            ★ Super Admin
          </span>
        );
      case 'ADMIN_PKL':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-teal-300">
            Admin PKL
          </span>
        );
      case 'TEACHER':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E6F4EA] text-[#064E3B] border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Guru Pembimbing
          </span>
        );
      case 'COMPANY_SUPERVISOR':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Mentor DUDI
          </span>
        );
      case 'STUDENT':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span> Siswa PKL
          </span>
        );
      default:
        return null;
    }
  };

  const filteredUsers = users.filter((u) => {
    if (search) {
      const q = search.toLowerCase();
      const matchName = u.name?.toLowerCase().includes(q);
      const matchUser = u.username?.toLowerCase().includes(q);
      if (!matchName && !matchUser) return false;
    }
    if (roleFilter === 'STUDENT' && u.role !== 'STUDENT') return false;
    if (roleFilter === 'TEACHER' && u.role !== 'TEACHER') return false;
    if (roleFilter === 'MENTOR' && u.role !== 'COMPANY_SUPERVISOR') return false;
    if (roleFilter === 'ADMIN' && u.role !== 'SUPER_ADMIN' && u.role !== 'ADMIN_PKL') return false;
    return true;
  });

  const totalUsersCount = users.length;
  const studentCount = users.filter((u) => u.role === 'STUDENT').length;
  const teacherCount = users.filter((u) => u.role === 'TEACHER').length;
  const mentorCount = users.filter((u) => u.role === 'COMPANY_SUPERVISOR').length;
  const adminCount = users.filter((u) => u.role === 'SUPER_ADMIN' || u.role === 'ADMIN_PKL').length;
  const activePercent = totalUsersCount > 0 ? Math.round((users.filter((u) => u.isActive !== false).length / totalUsersCount) * 100) : 100;

  // Sort users alphabetically A-Z or Z-A
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    const nameA = (a.name || '').trim().toLowerCase();
    const nameB = (b.name || '').trim().toLowerCase();
    return sortOrder === 'asc'
      ? nameA.localeCompare(nameB, 'id', { sensitivity: 'base' })
      : nameB.localeCompare(nameA, 'id', { sensitivity: 'base' });
  });

  // 32 items per page pagination
  const totalPages = Math.ceil(sortedUsers.length / ITEMS_PER_PAGE) || 1;
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, sortedUsers.length);
  const paginatedUsers = sortedUsers.slice(startIndex, endIndex);

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        {/* Title & Action Buttons matching Page 45 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Manajemen Akun & Hak Akses
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Kelola seluruh akun pengguna terdaftar, atur hak akses per peran, status aktif/non-aktif, dan reset kata sandi instan.
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-md shadow-teal-900/20 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" /> + Tambah Akun Pengguna / Admin
          </button>
        </div>

        {/* 4 Stat Badges matching Real Database Counts */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                TOTAL AKUN PENGGUNA
              </span>
              <span className="text-[9px] font-bold text-emerald-700 bg-[#E6F4EA] px-2 py-0.5 rounded-full">
                {activePercent}% AKTIF
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              {totalUsersCount} <span className="text-xs text-slate-400 font-semibold">Terdaftar</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                AKUN SISWA PKL
              </span>
              <span className="text-[9px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                XII RPL & TKJ
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              {studentCount} <span className="text-xs text-slate-400 font-semibold">Siswa</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                GURU PEMBIMBING
              </span>
              <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                MONEV AKTIF
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              {teacherCount} <span className="text-xs text-slate-400 font-semibold">Guru</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                MENTOR DUDI MITRA
              </span>
              <span className="text-[9px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                MITRA DUDI
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              {mentorCount} <span className="text-xs text-slate-400 font-semibold">Mentor</span>
            </div>
          </div>
        </div>

        {/* Filter Bar with Role Tabs */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, username, NIP/NIS..."
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
              />
            </div>

            {/* Pill Tabs for Roles & Sort */}
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 text-xs font-bold w-full sm:w-auto">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setRoleFilter('ALL')}
                  className={`px-3 py-1.5 rounded-full transition cursor-pointer ${
                    roleFilter === 'ALL'
                      ? 'bg-[#00897B] text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Semua ({totalUsersCount})
                </button>
                <button
                  onClick={() => setRoleFilter('STUDENT')}
                  className={`px-3 py-1.5 rounded-full transition cursor-pointer ${
                    roleFilter === 'STUDENT'
                      ? 'bg-[#00897B] text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Siswa ({studentCount})
                </button>
                <button
                  onClick={() => setRoleFilter('TEACHER')}
                  className={`px-3 py-1.5 rounded-full transition cursor-pointer ${
                    roleFilter === 'TEACHER'
                      ? 'bg-[#00897B] text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Guru ({teacherCount})
                </button>
                <button
                  onClick={() => setRoleFilter('MENTOR')}
                  className={`px-3 py-1.5 rounded-full transition cursor-pointer ${
                    roleFilter === 'MENTOR'
                      ? 'bg-[#00897B] text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Mentor ({mentorCount})
                </button>
                <button
                  onClick={() => setRoleFilter('ADMIN')}
                  className={`px-3 py-1.5 rounded-full transition cursor-pointer ${
                    roleFilter === 'ADMIN'
                      ? 'bg-[#00897B] text-white shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Admin ({adminCount})
                </button>
              </div>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                className="px-3.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 font-bold text-slate-700 cursor-pointer"
              >
                <option value="asc">Urutkan: A - Z</option>
                <option value="desc">Urutkan: Z - A</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table matching Page 45 */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-slate-700 uppercase font-black text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-4 w-10 text-center">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600 cursor-pointer accent-[#00695C]"
                    />
                  </th>
                  <th className="px-6 py-4">NAMA PENGGUNA</th>
                  <th className="px-6 py-4">USERNAME</th>
                  <th className="px-6 py-4">PERAN (ROLE)</th>
                  <th className="px-6 py-4">STATUS AKUN</th>
                  <th className="px-6 py-4">NO. KONTAK / WA</th>
                  <th className="px-6 py-4">TERAKHIR AKTIF</th>
                  <th className="px-6 py-4 text-center">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-10 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-teal-600" />
                      Memuat akun pengguna...
                    </td>
                  </tr>
                ) : paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-10 text-center text-slate-400">
                      Tidak ada akun pengguna yang cocok dengan pencarian.
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((u, idx) => {
                    const avatarBg =
                      u.role === 'SUPER_ADMIN'
                        ? 'bg-slate-900'
                        : idx % 3 === 0
                        ? 'bg-teal-800'
                        : idx % 3 === 1
                        ? 'bg-sky-700'
                        : 'bg-amber-700';
                    const initials = u.name.slice(0, 2).toUpperCase();

                    return (
                      <tr key={u.id} className="hover:bg-slate-50/80 transition">
                        <td className="px-4 py-4 text-center">
                          <input
                            type="checkbox"
                            className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600 cursor-pointer accent-[#00695C]"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full ${avatarBg} text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs`}>
                              {initials}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">{u.name}</div>
                              <div className="text-[10px] text-slate-400">{u.subtext}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-mono text-slate-800 font-bold block">@{u.username}</span>
                        </td>
                        <td className="px-6 py-4">{getRoleBadge(u.role)}</td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer border ${
                              u.isActive
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            }`}
                            title="Klik untuk ubah status aktif/non-aktif"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${u.isActive ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                            {u.isActive ? 'Aktif' : 'Non-Aktif'}
                          </button>
                        </td>
                        <td className="px-6 py-4 font-mono text-slate-600">{u.phone || '-'}</td>
                        <td className="px-6 py-4">
                          <div className="text-[11px] font-semibold text-slate-700">{u.lastActive}</div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                            {u.device === 'Mobile App' ? (
                              <>
                                <Smartphone className="w-3 h-3 text-teal-600" /> Mobile App
                              </>
                            ) : (
                              <>
                                <Laptop className="w-3 h-3 text-slate-500" /> Web Portal
                              </>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center whitespace-nowrap">
                          {u.role === 'SUPER_ADMIN' ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => handleOpenEdit(u)}
                                className="px-2.5 py-1 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1 transition cursor-pointer"
                                title="Edit Akun Super Admin"
                              >
                                <Edit className="w-3.5 h-3.5 text-slate-600" /> Edit
                              </button>
                              <Link
                                href="/profil"
                                className="px-2.5 py-1 text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg inline-flex items-center gap-1 transition"
                                title="Kelola Profil dan Kontak Root"
                              >
                                ⚙ Profil
                              </Link>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => handleOpenEdit(u)}
                                className="px-2.5 py-1 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1 transition cursor-pointer"
                                title="Edit Akun"
                              >
                                <Edit className="w-3.5 h-3.5 text-slate-600" /> Edit
                              </button>
                              <button
                                onClick={() => handleOpenReset(u)}
                                className="px-2.5 py-1 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-lg inline-flex items-center gap-1 transition cursor-pointer border border-amber-200"
                                title="Reset Kata Sandi"
                              >
                                <KeyRound className="w-3.5 h-3.5 text-amber-600" /> Reset PW
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                title="Hapus Akun"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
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
                {sortedUsers.length > 0 ? `${startIndex + 1} - ${endIndex}` : '0'}
              </b>{' '}
              dari <b className="text-slate-800">{sortedUsers.length}</b> akun pengguna terdaftar
              {sortedUsers.length < users.length && (
                <span className="text-slate-400"> (total keseluruhan: {users.length})</span>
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

        {/* Modal Reset Password */}
        {showResetModal && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-black text-slate-900 text-base">Reset Password Pengguna</h3>
                <button onClick={() => setShowResetModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-amber-50 p-3 rounded-2xl border border-amber-200 text-amber-900 text-xs space-y-1">
                <div>
                  Anda sedang mereset kata sandi untuk akun: <b>{selectedUser.name}</b> (@{selectedUser.username}).
                </div>
              </div>

              <form onSubmit={handleResetSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Password Baru</label>
                  <input
                    type="text"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs font-mono font-bold border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600"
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
                    className="px-5 py-2 text-xs font-bold bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    {submittingReset && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Simpan Password Baru
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Tambah Pengguna */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-black text-slate-900 text-base">Tambah Akun Pengguna / Admin</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600"
                    placeholder="Nama lengkap pengguna..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Username Login</label>
                    <input
                      type="text"
                      required
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 font-mono"
                      placeholder="contoh: admin_pkl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Peran (Role)</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 font-bold bg-white"
                    >
                      <option value="ADMIN_PKL">Admin PKL</option>
                      <option value="SUPER_ADMIN">Super Admin</option>
                      <option value="TEACHER">Guru Pembimbing</option>
                      <option value="STUDENT">Siswa</option>
                      <option value="COMPANY_SUPERVISOR">Mentor DUDI</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email (Opsional)</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600"
                      placeholder="email@sekolah.sch.id"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">No. WhatsApp / HP</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 font-mono"
                      placeholder="081234567890"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Password Awal (Opsional)</label>
                  <input
                    type="text"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 font-mono"
                    placeholder="Biarkan kosong untuk password default sesuai role"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Default: admin123 (Admin), guru123 (Guru), siswa123 (Siswa), dudi123 (Mentor).
                  </p>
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
                    className="px-5 py-2 text-xs font-bold bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl transition flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {submittingAdd && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Simpan Akun
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Edit Pengguna */}
        {showEditModal && editingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-black text-slate-900 text-base">Edit Informasi Akun</h3>
                  <p className="text-xs text-slate-400">@{editingUser.username}</p>
                </div>
                <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Username Login</label>
                    <input
                      type="text"
                      disabled
                      value={editFormData.username}
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-200 bg-slate-100 text-slate-500 rounded-xl font-mono cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Peran (Role)</label>
                    <select
                      value={editFormData.role}
                      onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 font-bold bg-white"
                    >
                      <option value="ADMIN_PKL">Admin PKL</option>
                      <option value="SUPER_ADMIN">Super Admin</option>
                      <option value="TEACHER">Guru Pembimbing</option>
                      <option value="STUDENT">Siswa</option>
                      <option value="COMPANY_SUPERVISOR">Mentor DUDI</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={editFormData.email}
                      onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nomor WhatsApp / HP</label>
                    <input
                      type="tel"
                      value={editFormData.phone}
                      onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600 font-mono"
                      placeholder="081234567890"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.isActive}
                      onChange={(e) => setEditFormData({ ...editFormData, isActive: e.target.checked })}
                      className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 accent-[#00695C]"
                    />
                    <span className="text-xs font-bold text-slate-800">Akun Aktif (Dapat Login ke Sistem)</span>
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submittingEdit}
                    className="px-5 py-2 text-xs font-bold bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl transition flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {submittingEdit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Simpan Perubahan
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
