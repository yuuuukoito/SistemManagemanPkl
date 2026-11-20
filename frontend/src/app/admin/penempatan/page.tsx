'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import { useToast } from '@/lib/toastContext';
import {
  Search,
  Plus,
  Trash2,
  Edit,
  Layers,
  X,
  Loader2,
  Building2,
  User,
  GraduationCap,
  Calendar,
  FileText,
  Users,
  CheckCircle2,
  Briefcase,
  ExternalLink,
} from 'lucide-react';

export default function AdminPenempatanPage() {
  const { showToast } = useToast();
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

  // Multi-select and filter states
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
  const [selectedPlacementIds, setSelectedPlacementIds] = useState<number[]>([]);
  const [studentSearchModal, setStudentSearchModal] = useState('');
  const [modalMajorFilter, setModalMajorFilter] = useState<string>('ALL');
  const [filterMajor, setFilterMajor] = useState<string>('ALL');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Helper function to extract or infer student major cleanly
  const getStudentMajor = (s: any): string => {
    if (!s) return 'Umum';
    if (s.major && typeof s.major === 'string' && s.major.trim()) {
      return s.major.trim();
    }
    const c = (s.className || '').toUpperCase();
    if (c.includes('TKJ')) return 'Teknik Komputer & Jaringan';
    if (c.includes('RPL')) return 'Rekayasa Perangkat Lunak';
    if (c.includes('DKV')) return 'Desain Komunikasi Visual';
    if (c.includes('TBSM')) return 'Teknik & Bisnis Sepeda Motor';
    if (c.includes('AKL')) return 'Akuntansi Keuangan Lembaga';
    return 'Umum';
  };

  // Distinct list of available majors from all loaded students
  const availableMajors = Array.from(
    new Set(students.map((s) => getStudentMajor(s)).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, 'id'));

  // Students list filtered and sorted alphabetically (A-Z) for the modal
  const filteredModalStudents = students
    .filter((s) => {
      const sMajor = getStudentMajor(s);
      if (modalMajorFilter !== 'ALL' && sMajor !== modalMajorFilter) {
        return false;
      }
      if (!studentSearchModal) return true;
      const q = studentSearchModal.toLowerCase();
      const sName = (s.user?.name || '').toLowerCase();
      const sClass = (s.className || '').toLowerCase();
      const sNis = (s.nis || '').toLowerCase();
      const sMajorLow = sMajor.toLowerCase();
      return sName.includes(q) || sClass.includes(q) || sNis.includes(q) || sMajorLow.includes(q);
    })
    .sort((a, b) => {
      const nameA = (a.user?.name || '').trim().toLowerCase();
      const nameB = (b.user?.name || '').trim().toLowerCase();
      return nameA.localeCompare(nameB, 'id', { sensitivity: 'base' });
    });

  const handleBulkDeletePlacements = async () => {
    if (selectedPlacementIds.length === 0) return;
    if (confirm(`Apakah Anda yakin ingin menghapus ${selectedPlacementIds.length} penempatan PKL yang dipilih?`)) {
      const res = await api.post('/placements/bulk-delete', { ids: selectedPlacementIds });
      if (res.success) {
        showToast('success', `${selectedPlacementIds.length} data penempatan berhasil dihapus.`, 3500);
        setSelectedPlacementIds([]);
        loadData();
      } else {
        showToast('error', res.message || 'Gagal menghapus penempatan massal.', 4000);
      }
    }
  };

  const [formData, setFormData] = useState({
    studentId: '',
    companyId: '',
    periodId: '',
    teacherId: '',
    companySupervisorId: '',
    division: '',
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

  const filteredPlacements = placements.filter((p) => {
    if (filterMajor !== 'ALL') {
      const sMajor = getStudentMajor(p.student);
      if (sMajor !== filterMajor) return false;
    }
    if (!search) return true;
    const q = search.toLowerCase();
    const sName = p.student?.user?.name?.toLowerCase() || '';
    const sNis = p.student?.nis?.toLowerCase() || '';
    const cName = p.company?.name?.toLowerCase() || '';
    const sMajor = getStudentMajor(p.student).toLowerCase();
    return sName.includes(q) || sNis.includes(q) || cName.includes(q) || sMajor.includes(q);
  });

  const sortedPlacements = [...filteredPlacements].sort((a, b) => {
    const nameA = (a.student?.user?.name || '').trim().toLowerCase();
    const nameB = (b.student?.user?.name || '').trim().toLowerCase();
    return sortOrder === 'asc'
      ? nameA.localeCompare(nameB, 'id', { sensitivity: 'base' })
      : nameB.localeCompare(nameA, 'id', { sensitivity: 'base' });
  });

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedId(null);
    setSelectedStudentIds([]);
    setStudentSearchModal('');
    setModalMajorFilter('ALL');
    setFormData({
      studentId: '',
      companyId: companies.length > 0 ? String(companies[0].id) : '',
      periodId: periods.length > 0 ? String(periods[0].id) : '',
      teacherId: teachers.length > 0 ? String(teachers[0].id) : '',
      companySupervisorId: '',
      division: '',
      status: 'BERJALAN',
      notes: '',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (p: any) => {
    setIsEditing(true);
    setSelectedId(p.id);
    setSelectedStudentIds([p.studentId]);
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

    if (!isEditing && selectedStudentIds.length === 0) {
      setMessage('Pilih minimal 1 siswa untuk penempatan.');
      setSubmitting(false);
      return;
    }

    let res;
    if (isEditing && selectedId) {
      res = await api.put(`/placements/${selectedId}`, formData);
    } else {
      res = await api.post('/placements', {
        ...formData,
        studentIds: selectedStudentIds,
      });
    }

    if (res.success) {
      setShowModal(false);
      setSelectedStudentIds([]);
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
        showToast('success', `Penempatan PKL untuk ${name} berhasil dihapus.`, 3500);
        loadData();
      } else {
        showToast('error', res.message || 'Gagal menghapus penempatan.', 4000);
      }
    }
  };

  // Selected company's supervisors
  const selectedCompanyObj = companies.find((c) => String(c.id) === String(formData.companyId));
  const availableSupervisors = selectedCompanyObj?.supervisors || [];

  const totalPlacements = placements.length;
  const activePlacements = placements.filter((p) => p.status === 'BERJALAN').length;
  const completeMentors = placements.filter((p) => p.teacherId && p.companySupervisorId).length;

  return (
    <DashboardLayout allowedRoles={['SUPER_ADMIN', 'ADMIN_PKL']}>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Penempatan Siswa
            </h1>
          </div>
          <button
            onClick={handleOpenAdd}
            className="w-full sm:w-auto justify-center px-4 py-2.5 bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-teal-900/20 active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>+ Tambah Penempatan</span>
          </button>
        </div>

        {/* 4 Metric Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">TOTAL PENEMPATAN</span>
              <div className="w-7 h-7 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1.5">{totalPlacements} Siswa</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">PKL AKTIF</span>
              <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-emerald-700 mt-1.5">{activePlacements} Berjalan</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">PEMBIMBING LENGKAP</span>
              <div className="w-7 h-7 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1.5">{completeMentors} Siswa</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">MITRA TERLIBAT</span>
              <div className="w-7 h-7 rounded-xl bg-teal-50 text-[#00695C] flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1.5">{companies.length} Perusahaan</div>
          </div>
        </div>

        {/* Search, Filter & Sort Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-2.5 items-center w-full sm:w-auto flex-1">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari siswa, NIS, atau perusahaan..."
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00695C] focus:bg-white transition"
              />
            </div>

            <select
              value={filterMajor}
              onChange={(e) => setFilterMajor(e.target.value)}
              className="w-full sm:w-auto px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00695C] font-semibold text-slate-700 cursor-pointer"
            >
              <option value="ALL">Semua Jurusan</option>
              {availableMajors.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
            className="w-full sm:w-auto px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00695C] font-bold text-slate-700 cursor-pointer"
          >
            <option value="asc">Urutkan Nama: A - Z</option>
            <option value="desc">Urutkan Nama: Z - A</option>
          </select>
        </div>

        {/* Selected Action Bar */}
        {selectedPlacementIds.length > 0 && (
          <div className="bg-[#042F2C] text-white p-3.5 rounded-2xl flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="flex items-center gap-2 text-xs font-bold pl-2">
              <span className="w-6 h-6 rounded-full bg-emerald-500 text-[#042F2C] flex items-center justify-center text-[11px] font-black">
                {selectedPlacementIds.length}
              </span>
              <span>Penempatan Terpilih</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedPlacementIds([])}
                className="px-3 py-1.5 bg-emerald-900/60 hover:bg-emerald-900 text-teal-100 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Batal Pilihan
              </button>
              <button
                onClick={handleBulkDeletePlacements}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus {selectedPlacementIds.length} Penempatan
              </button>
            </div>
          </div>
        )}

        {/* Table matching Page 38 & 39 */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 min-w-[850px]">
              <thead className="bg-slate-50 text-slate-700 uppercase font-black text-[11px] border-b border-slate-200 whitespace-nowrap">
                <tr>
                  <th className="px-4 py-3.5 w-10 text-center">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded text-[#00695C] focus:ring-[#00695C] cursor-pointer"
                      checked={placements.length > 0 && selectedPlacementIds.length === placements.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedPlacementIds(placements.map((p) => p.id));
                        } else {
                          setSelectedPlacementIds([]);
                        }
                      }}
                    />
                  </th>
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
                    <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#00695C]" />
                      Memuat daftar penempatan siswa...
                    </td>
                  </tr>
                ) : sortedPlacements.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                      Belum ada data penempatan siswa yang cocok.
                    </td>
                  </tr>
                ) : (
                  sortedPlacements.map((p) => (
                      <tr
                        key={p.id}
                        className={`transition ${
                          selectedPlacementIds.includes(p.id) ? 'bg-teal-50/50' : 'hover:bg-slate-50/80'
                        }`}
                      >
                        <td className="px-4 py-4 text-center">
                          <input
                            type="checkbox"
                            className="w-4 h-4 rounded text-[#00695C] focus:ring-[#00695C] cursor-pointer"
                            checked={selectedPlacementIds.includes(p.id)}
                            onChange={() => {
                              setSelectedPlacementIds((prev) =>
                                prev.includes(p.id) ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                              );
                            }}
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-teal-50 text-[#00695C] border border-teal-200/60 font-black text-xs flex items-center justify-center shrink-0">
                              {(p.student?.user?.name || 'S')[0]}
                            </div>
                            <div>
                              <div className="font-black text-slate-900">{p.student?.user?.name}</div>
                              <div className="text-[11px] text-slate-400">
                                {p.student?.className} • <span className="text-teal-700 font-medium">{getStudentMajor(p.student)}</span> • NIS: {p.student?.nis}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-[#00695C]">{p.company?.name}</div>
                          <div className="text-[11px] text-slate-500">Divisi: {p.division || 'Umum'}</div>
                        </td>
                        <td className="px-6 py-4 text-slate-700">
                          {p.teacher?.user?.name ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800">
                              <GraduationCap className="w-3.5 h-3.5 text-teal-600" />
                              {p.teacher.user.name}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">Belum ditentukan</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-slate-700">
                          {p.companySupervisor?.user?.name ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800">
                              <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
                              {p.companySupervisor.user.name}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">Belum ditentukan</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-slate-600 font-medium whitespace-nowrap">
                          {p.period?.academicYear || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap shrink-0 select-none ${
                              p.status === 'BERJALAN'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : p.status === 'SELESAI'
                                ? 'bg-teal-50 text-teal-700 border-teal-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            <span
                              className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${
                                p.status === 'BERJALAN'
                                  ? 'bg-emerald-500'
                                  : p.status === 'SELESAI'
                                  ? 'bg-teal-500'
                                  : 'bg-slate-400'
                              }`}
                            />
                            <span>{p.status}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-1 whitespace-nowrap">
                          <a
                            href={`/laporan/cetak/${p.id}`}
                            target="_blank"
                            className="px-2.5 py-1 text-[11px] font-bold text-[#00695C] bg-teal-50 hover:bg-teal-100 rounded-lg inline-block transition"
                          >
                            Lembar PKL
                          </a>
                          <button
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 text-slate-500 hover:text-[#00695C] hover:bg-teal-50 rounded-lg transition"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id, p.student?.user?.name)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Hapus"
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
                <h3 className="font-black text-slate-900 text-base">
                  {isEditing ? 'Edit Penempatan PKL' : 'Buat Penempatan PKL Siswa'}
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
                {!isEditing ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-800">
                        Pilih Siswa / Kelompok ({selectedStudentIds.length} Terpilih)
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const visibleIds = filteredModalStudents.map((s) => s.id);
                          const allVisibleSelected =
                            visibleIds.length > 0 &&
                            visibleIds.every((id) => selectedStudentIds.includes(id));
                          if (allVisibleSelected) {
                            setSelectedStudentIds((prev) =>
                              prev.filter((id) => !visibleIds.includes(id))
                            );
                          } else {
                            setSelectedStudentIds((prev) =>
                              Array.from(new Set([...prev, ...visibleIds]))
                            );
                          }
                        }}
                        className="text-[11px] font-bold text-[#00695C] hover:underline cursor-pointer"
                      >
                        {filteredModalStudents.length > 0 &&
                        filteredModalStudents.every((s) => selectedStudentIds.includes(s.id))
                          ? 'Batal Pilih Semua'
                          : `Pilih Semua (${filteredModalStudents.length} Siswa)`}
                      </button>
                    </div>

                    {/* Filter Pencarian & Pilihan Jurusan */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <div className="sm:col-span-7">
                        <input
                          type="text"
                          value={studentSearchModal}
                          onChange={(e) => setStudentSearchModal(e.target.value)}
                          placeholder="Cari nama siswa, NIS, atau kelas..."
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00695C]"
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <select
                          value={modalMajorFilter}
                          onChange={(e) => setModalMajorFilter(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00695C] font-semibold text-slate-700 cursor-pointer"
                        >
                          <option value="ALL">Semua Jurusan</option>
                          {availableMajors.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 bg-white shadow-inner">
                      {filteredModalStudents.length === 0 ? (
                        <div className="py-6 text-center text-xs text-slate-400">
                          Tidak ada siswa yang sesuai pencarian atau jurusan yang dipilih.
                        </div>
                      ) : (
                        filteredModalStudents.map((s) => {
                          const isSelected = selectedStudentIds.includes(s.id);
                          const hasActivePlacement = s.placements?.some(
                            (p: any) => p.status === 'BERJALAN'
                          );
                          const majorName = getStudentMajor(s);
                          return (
                            <label
                              key={s.id}
                              className={`flex items-center justify-between px-3 py-2 text-xs cursor-pointer transition ${
                                isSelected ? 'bg-teal-50/80 font-bold' : 'hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <input
                                  type="checkbox"
                                  className="w-4 h-4 rounded text-[#00695C] focus:ring-[#00695C] cursor-pointer"
                                  checked={isSelected}
                                  onChange={() => {
                                    setSelectedStudentIds((prev) =>
                                      prev.includes(s.id)
                                        ? prev.filter((id) => id !== s.id)
                                        : [...prev, s.id]
                                    );
                                  }}
                                />
                                <div>
                                  <span className="text-slate-900 font-bold block">{s.user.name}</span>
                                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-0.5">
                                    <span className="font-semibold text-slate-600">{s.className}</span>
                                    <span>•</span>
                                    <span className="text-teal-700 font-medium">{majorName}</span>
                                    <span>•</span>
                                    <span>NIS: {s.nis}</span>
                                  </div>
                                </div>
                              </div>
                              {hasActivePlacement && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 shrink-0 ml-2">
                                  Sudah Ada PKL
                                </span>
                              )}
                            </label>
                          );
                        })
                      )}
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Siswa</label>
                    <select
                      disabled
                      value={formData.studentId}
                      className="w-full px-3 py-2 text-xs border border-slate-200 bg-slate-100 rounded-xl text-slate-600 font-bold"
                    >
                      {[...students]
                        .sort((a, b) =>
                          (a.user?.name || '').localeCompare(b.user?.name || '', 'id', {
                            sensitivity: 'base',
                          })
                        )
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.user.name} ({s.className} • {getStudentMajor(s)} - NIS: {s.nis})
                          </option>
                        ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Perusahaan Mitra (DUDI)</label>
                    <select
                      required
                      value={formData.companyId}
                      onChange={(e) => setFormData({ ...formData, companyId: e.target.value, companySupervisorId: '' })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                    >
                      {companies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Periode PKL</label>
                    <select
                      required
                      value={formData.periodId}
                      onChange={(e) => setFormData({ ...formData, periodId: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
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
                    <label className="block text-xs font-bold text-slate-700 mb-1">Guru Pembimbing Sekolah</label>
                    <select
                      value={formData.teacherId}
                      onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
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
                    <label className="block text-xs font-bold text-slate-700 mb-1">Mentor Lapangan (DUDI)</label>
                    <select
                      value={formData.companySupervisorId}
                      onChange={(e) => setFormData({ ...formData, companySupervisorId: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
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
                    <label className="block text-xs font-bold text-slate-700 mb-1">Divisi / Bagian</label>
                    <input
                      type="text"
                      value={formData.division}
                      onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
                      placeholder="Contoh: Divisi IT / Keuangan / Bengkel / Desain"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Status Penempatan</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C] font-bold"
                    >
                      <option value="BERJALAN">BERJALAN</option>
                      <option value="SELESAI">SELESAI</option>
                      <option value="DIBATALKAN">DIBATALKAN</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Khusus</label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#00695C]"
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
                    className="px-4 py-2 text-xs font-bold bg-[#00695C] hover:bg-[#004D40] text-white rounded-xl transition flex items-center gap-1.5 shadow-md shadow-teal-900/20"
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
