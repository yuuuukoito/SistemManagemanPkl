'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/authContext';
import {
  Lock,
  User,
  ArrowRight,
  Loader2,
  Sparkles,
  ShieldCheck,
  Eye,
  EyeOff,
  GraduationCap,
  UserCheck,
  Building2,
  BookCheck,
  CheckCircle2,
} from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [activeTab, setActiveTab] = useState<'STUDENT' | 'STAFF' | 'COMPANY'>('STUDENT');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const result = await login(identifier, password);
    if (!result.success) {
      setErrorMessage(result.message || 'NIS/Email/Username atau password salah.');
    }
    setLoading(false);
  };

  const getRoleTabDetails = () => {
    switch (activeTab) {
      case 'STUDENT':
        return {
          label: 'NIS (Nomor Induk Siswa)',
          placeholder: 'Masukkan NIS Anda (contoh: 21001)',
          helpText: 'Gunakan NIS dan password yang diberikan sekolah.',
          icon: <GraduationCap className="w-4 h-4 text-indigo-400" />,
        };
      case 'STAFF':
        return {
          label: 'Username / NIP / Email Guru',
          placeholder: 'contoh: superadmin atau budi.santoso@smk.sch.id',
          helpText: 'Akun Admin PKL & Guru Pembimbing Sekolah.',
          icon: <UserCheck className="w-4 h-4 text-emerald-400" />,
        };
      case 'COMPANY':
        return {
          label: 'Email / Username Pembimbing Industri',
          placeholder: 'contoh: rian.pratama@telkom.co.id',
          helpText: 'Akun Instruktur / Pembimbing Industri DUDI.',
          icon: <Building2 className="w-4 h-4 text-amber-400" />,
        };
    }
  };

  const tabInfo = getRoleTabDetails();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#0A0F1D] text-slate-100 selection:bg-indigo-500 selection:text-white relative overflow-hidden font-sans">
      {/* Dynamic Background Ambient Lighting */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[140px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-violet-600/15 rounded-full blur-[160px] pointer-events-none"></div>
      <div className="absolute top-[40%] right-[30%] w-[350px] h-[350px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Left Branding Showcase Panel */}
      <div className="lg:w-7/12 p-8 lg:p-16 flex flex-col justify-between relative z-10 border-b lg:border-b-0 lg:border-r border-slate-800/80 bg-slate-900/30 backdrop-blur-md">
        <div>
          {/* Top Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-indigo-500/20 to-violet-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold mb-8 shadow-lg shadow-indigo-500/5">
            <Sparkles className="w-4 h-4 text-indigo-400 animate-spin" style={{ animationDuration: '6s' }} />
            Platform Resmi Manajemen PKL • SMK RPL Digital 2026
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
            Sistem Manajemen <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-300 to-cyan-300">
              Praktik Kerja Lapangan
            </span>
          </h1>

          <p className="text-slate-400 text-sm sm:text-base mt-5 max-w-xl leading-relaxed font-normal">
            Platform terpadu untuk monitoring presensi web real-time, pengisian jurnal harian, supervisi guru pembimbing, dan evaluasi nilai industri.
          </p>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-10 max-w-2xl">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-indigo-500/40 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-3 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-bold text-slate-200">Presensi Web Real-Time</h3>
              <p className="text-[11px] text-slate-400 mt-1">Absensi akurat dengan toleransi jam kerja industri</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-emerald-500/40 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3 group-hover:scale-110 transition-transform">
                <BookCheck className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-bold text-slate-200">Jurnal Harian & Foto</h3>
              <p className="text-[11px] text-slate-400 mt-1">Dokumentasi kegiatan kerja dan review pembimbing</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-cyan-500/40 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-3 group-hover:scale-110 transition-transform">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-bold text-slate-200">Penempatan Perusahaan</h3>
              <p className="text-[11px] text-slate-400 mt-1">Integrasi DUDI industri terverifikasi</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-violet-500/40 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-3 group-hover:scale-110 transition-transform">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-bold text-slate-200">Sertifikat & Penilaian</h3>
              <p className="text-[11px] text-slate-400 mt-1">Rekap nilai otomatis & cetak sertifikat resmi</p>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-12 text-xs text-slate-500 flex items-center justify-between border-t border-slate-800/80 pt-6">
          <span>© 2026 SMK Rekayasa Perangkat Lunak</span>
          <span className="flex items-center gap-1 text-emerald-400 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span> Server Aktif
          </span>
        </div>
      </div>

      {/* Right Login Form Container */}
      <div className="lg:w-5/12 p-6 sm:p-12 flex flex-col justify-center items-center relative z-10">
        <div className="w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl shadow-indigo-950/60">
          <div className="mb-6">
            <h2 className="text-2xl font-black text-white tracking-tight">Masuk ke Portal</h2>
            <p className="text-xs text-slate-400 mt-1">Pilih tipe akun Anda lalu masuk dengan identitas resmi.</p>
          </div>

          {/* Interactive Role Switcher Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800/80 mb-6">
            <button
              type="button"
              onClick={() => {
                setActiveTab('STUDENT');
                setErrorMessage('');
              }}
              className={`py-2 px-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'STUDENT'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" /> Siswa
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('STAFF');
                setErrorMessage('');
              }}
              className={`py-2 px-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'STAFF'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" /> Guru / Admin
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('COMPANY');
                setErrorMessage('');
              }}
              className={`py-2 px-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'COMPANY'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" /> Industri
            </button>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0"></span>
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                <span>{tabInfo.label}</span>
                {tabInfo.icon}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={tabInfo.placeholder}
                  className="w-full pl-10 pr-4 py-3 bg-slate-950/70 border border-slate-800 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1 font-medium">{tabInfo.helpText}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Kata Sandi (Password)</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi Anda"
                  className="w-full pl-10 pr-10 py-3 bg-slate-950/70 border border-slate-800 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-1 rounded-lg transition cursor-pointer"
                  title={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-2xl text-xs font-extrabold transition-all duration-200 flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/30 hover:shadow-indigo-500/50 hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-50 mt-4"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Memeriksa Kredensial...
                </>
              ) : (
                <>
                  Masuk Sekarang <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Helper Notice */}
          <div className="mt-6 pt-5 border-t border-slate-800/80 text-center">
            <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Siswa login menggunakan <strong>NIS</strong> (Password: <code>siswa123</code>)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

