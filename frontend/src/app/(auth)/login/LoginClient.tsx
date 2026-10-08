'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import { PantauLogo } from '@/components/common/PantauLogo';
import {
  Lock,
  User,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
  ShieldCheck,
  Wifi,
  Sparkles,
  HelpCircle,
  Check,
  Phone,
  X,
} from 'lucide-react';

interface LoginClientProps {
  initialAdminPhone?: string;
}

export function LoginClient({ initialAdminPhone }: LoginClientProps) {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [adminPhone, setAdminPhone] = useState<string>(() => {
    if (initialAdminPhone && initialAdminPhone.trim().length > 0) {
      return initialAdminPhone.trim();
    }
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('pantau_admin_phone');
      if (cached && cached.trim().length > 0) return cached.trim();
    }
    return '081392950231';
  });
  const [showForgotModal, setShowForgotModal] = useState(false);

  useEffect(() => {
    api.get('/auth/admin-contact').then((res) => {
      if (res.success && res.data?.phone) {
        setAdminPhone(res.data.phone);
        if (typeof window !== 'undefined') {
          localStorage.setItem('pantau_admin_phone', res.data.phone);
        }
      }
    }).catch(() => {});
  }, []);

  const getWaLink = (message: string) => {
    const cleaned = adminPhone.replace(/[^0-9]/g, '');
    const num = cleaned.startsWith('0') ? '62' + cleaned.slice(1) : cleaned;
    return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const result = await login(identifier, password);
    if (!result.success) {
      setErrorMessage(result.message || 'NISN/NIS atau kata sandi tidak sesuai.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#042f2c] flex flex-col items-center justify-center p-3 sm:p-6 relative overflow-hidden select-none">
      {/* Ambient background glow matching PantauPKL theme */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-gradient-to-b from-teal-500/20 via-emerald-600/10 to-transparent blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-20 right-0 w-80 h-80 bg-teal-700/15 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Container - Responsive layout: 2-column on desktop (lg+), clean card on mobile */}
      <div className="w-full max-w-md lg:max-w-5xl bg-white rounded-3xl shadow-2xl border border-teal-900/30 overflow-hidden relative z-10 flex flex-col lg:flex-row">
        {/* Left Side (Desktop Hero & Branding Showcase) */}
        <div className="bg-gradient-to-br from-[#064e3b] via-[#053d2f] to-[#042f2c] text-white p-6 sm:p-8 lg:p-12 lg:w-1/2 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r border-teal-800/40">
          {/* Subtle Ambient Decorative Circles */}
          <div className="absolute -top-16 -left-16 w-52 h-52 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
          <div className="absolute -bottom-16 -right-16 w-52 h-52 bg-teal-400/10 rounded-full blur-2xl pointer-events-none"></div>

          <div>
            {/* Top Brand Tag */}
            <div className="flex items-center gap-3 mb-6">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-md shadow-emerald-950/40"
                style={{
                  background: 'linear-gradient(135deg, #10B981 0%, #0D9488 50%, #00695C 100%)',
                  border: '1.5px solid rgba(255, 255, 255, 0.25)',
                }}
              >
                <span className="flex items-baseline">
                  P<span className="w-1.5 h-1.5 rounded-full bg-white ml-0.5 mb-1 inline-block"></span>
                </span>
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-none">
                  Pantau<span className="text-teal-400">PKL</span>
                </h1>
                <p className="text-[11px] text-teal-200/80 font-medium tracking-wide mt-1">
                  SMK MUHAMMADIYAH PAKEM
                </p>
              </div>
            </div>

            <h2 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight leading-snug">
              Sistem Monitoring & Presensi Magang PKL Terpadu
            </h2>
            <p className="text-xs sm:text-sm text-teal-100/80 mt-2 leading-relaxed">
              Platform digital terintegrasi untuk siswa, guru pembimbing, dan mentor industri (DUDI) dalam memantau presensi geofence, validasi logbook, dan evaluasi berkala.
            </p>

            {/* Feature Pills on Desktop */}
            <div className="hidden lg:grid grid-cols-1 gap-3.5 mt-8">
              <div className="flex items-start gap-3 bg-white/5 p-3 rounded-2xl border border-white/10 backdrop-blur-xs">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Presensi Geofencing GPS Real-time</h4>
                  <p className="text-[11px] text-teal-200/70 mt-0.5">Validasi lokasi presensi siswa dalam radius kantor DUDI terverifikasi.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-white/5 p-3 rounded-2xl border border-white/10 backdrop-blur-xs">
                <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Logbook & Verifikasi Multi-Role</h4>
                  <p className="text-[11px] text-teal-200/70 mt-0.5">Pencatatan aktivitas harian langsung disetujui Guru dan Mentor Industri.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Accreditation */}
          <div className="pt-6 border-t border-teal-800/40 flex items-center justify-between text-xs text-teal-200/60 mt-6 lg:mt-0">
            <span>Jurusan Teknik Komputer & Jaringan (TKJ)</span>
            <span className="font-semibold text-teal-300">Tahun Ajaran 2025/2026</span>
          </div>
        </div>

        {/* Right Side (Form Login Area) */}
        <div className="p-6 sm:p-8 lg:p-12 lg:w-1/2 flex flex-col justify-between bg-white">
          <div>
            {/* Header Form */}
            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Selamat Datang Kembali
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Masukkan kredensial akun Anda untuk mengakses sistem
              </p>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in duration-200">
                <div className="w-2 h-2 rounded-full bg-rose-500 shrink-0"></div>
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Field 1: NISN / NIS / Username */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  NISN / NIS / Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Contoh: 68492011 atau superadmin"
                    className="w-full pl-10 pr-4 py-3 text-xs sm:text-sm border border-slate-200 rounded-2xl bg-slate-50/50 focus:bg-white focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10 transition font-medium text-slate-800 placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Field 2: Kata Sandi */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-xs font-bold text-teal-700 hover:text-teal-800 transition cursor-pointer"
                  >
                    Lupa Sandi?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi akun"
                    className="w-full pl-10 pr-11 py-3 text-xs sm:text-sm border border-slate-200 rounded-2xl bg-slate-50/50 focus:bg-white focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10 transition font-medium text-slate-800 placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me Checkbox */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300 rounded-md cursor-pointer accent-teal-600"
                  />
                  <span className="text-xs text-slate-600 font-medium">Ingat saya di perangkat ini</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-2xl text-xs sm:text-sm font-bold text-white transition flex items-center justify-center gap-2 shadow-lg shadow-teal-900/20 active:scale-98 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                style={{
                  background: 'linear-gradient(135deg, #00897B 0%, #00695C 100%)',
                }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Memverifikasi Akun...</span>
                  </>
                ) : (
                  <>
                    Masuk ke Dashboard <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* WhatsApp Support Row */}
              <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5 font-medium">
                  <HelpCircle className="w-3.5 h-3.5 text-teal-700 shrink-0" /> Kendala login?
                </span>
                <a
                  href={getWaLink('Halo Admin PKL SMK Muhammadiyah Pakem, saya mengalami kendala saat login ke aplikasi PantauPKL. Mohon bantuannya.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold text-teal-700 hover:text-teal-800 hover:underline"
                  title="Hubungi Admin via WhatsApp"
                >
                  <Phone className="w-3 h-3 text-emerald-600" />
                  <span>WA: {adminPhone}</span>
                </a>
              </div>
            </form>
          </div>

          {/* Modal Bantuan Lupa Sandi */}
          {showForgotModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 text-slate-800 relative space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-teal-50 text-[#00695C] border border-teal-200/60 flex items-center justify-center">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 leading-tight">Bantuan Lupa Sandi</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">SMK Muhammadiyah Pakem</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Untuk alasan keamanan, reset kata sandi dilakukan secara resmi oleh <b>Administrator PKL</b>. Silakan hubungi admin via WhatsApp untuk konfirmasi data akun Anda.
                </p>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600">Nomor WhatsApp Admin:</span>
                  <span className="font-mono font-bold text-[#00695C] text-sm">{adminPhone}</span>
                </div>

                <div className="space-y-2 pt-1">
                  <a
                    href={getWaLink('Halo Admin PKL SMK Muhammadiyah Pakem, saya lupa kata sandi akun saya di aplikasi PantauPKL. Mohon bantuan untuk reset kata sandi. Terima kasih.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white transition flex items-center justify-center gap-2 shadow-md cursor-pointer hover:opacity-95"
                    style={{
                      background: 'linear-gradient(135deg, #00695C 0%, #004D40 100%)',
                    }}
                  >
                    <Phone className="w-4 h-4" /> Hubungi Admin via WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Footer Security Badges */}
          <div className="mt-6 pt-4 border-t border-slate-100 text-center space-y-1">
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-600">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
              <span>Sistem Informasi Presensi Terverifikasi</span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium">
              PantauPKL v1.2.0 • Edisi Magang PKL SMK Muhammadiyah Pakem
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
