'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/authContext';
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
  ChevronDown,
} from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showDemoDrawer, setShowDemoDrawer] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const result = await login(identifier, password);
    if (!result.success) {
      setErrorMessage(result.message || 'NISN/NIS/Email atau kata sandi tidak sesuai.');
    }
    setLoading(false);
  };

  const handleQuickDemo = (userIdentifier: string, userPass: string) => {
    setIdentifier(userIdentifier);
    setPassword(userPass);
    setShowDemoDrawer(false);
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
                  <h4 className="text-xs font-bold text-white">Logbook Aktivitas & Review Terpadu</h4>
                  <p className="text-[11px] text-teal-200/70 mt-0.5">Unggah jurnal kegiatan harian dengan review instan dari Guru dan Mentor DUDI.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Academic Info */}
          <div className="mt-6 pt-5 border-t border-teal-800/60 flex items-center justify-between text-[11px] text-teal-200/70">
            <span>Tahun Ajaran 2026/2027</span>
            <span className="font-semibold text-emerald-300">● Server Online</span>
          </div>
        </div>

        {/* Right Side (Login Form Container) */}
        <div className="bg-white p-6 sm:p-8 lg:p-10 lg:w-1/2 text-slate-800 flex flex-col justify-between">
          <div>
            <div className="mb-6">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Masuk ke Akun</h2>
              <p className="text-xs text-slate-500 mt-1">
                Gunakan NISN / Username yang terdaftar di sekolah
              </p>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* NISN / Username */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  NISN / Username / Email
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-700">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="superadmin atau NISN..."
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-100 transition shadow-inner"
                  />
                </div>
              </div>

              {/* Kata Sandi */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-100 transition shadow-inner"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer transition"
                    title={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Ingat akun saya & Lupa Sandi */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 text-teal-700 rounded border-slate-300 focus:ring-teal-600 accent-[#00695C] cursor-pointer"
                  />
                  <span>Ingat akun saya</span>
                </label>
                <a
                  href="#bantuan"
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Silakan hubungi Guru Pembimbing PKL di SMK Muhammadiyah Pakem untuk reset kata sandi.');
                  }}
                  className="text-xs font-bold text-teal-700 hover:text-teal-800 hover:underline"
                >
                  Lupa Sandi?
                </a>
              </div>

              {/* Masuk ke Dashboard Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-2xl text-xs sm:text-sm font-bold text-white transition flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-50 mt-4 active:scale-[0.99]"
                style={{
                  background: 'linear-gradient(135deg, #00695C 0%, #004D40 100%)',
                  boxShadow: '0 4px 14px rgba(0, 105, 92, 0.35)',
                }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Memverifikasi Akun...
                  </>
                ) : (
                  <>
                    Masuk ke Dashboard <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Switcher */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowDemoDrawer(!showDemoDrawer)}
                className="w-full py-2.5 px-3 bg-teal-50 hover:bg-teal-100/70 border border-teal-200/80 text-teal-900 rounded-xl text-xs font-bold flex items-center justify-between transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                  <span>Akun Cepat / Akun Default Login</span>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDemoDrawer ? 'rotate-180' : ''}`} />
              </button>

              {showDemoDrawer && (
                <div className="mt-2.5 p-2 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-xs animate-in fade-in duration-150">
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('superadmin@smk.sch.id', 'admin123')}
                    className="w-full text-left p-2.5 rounded-lg bg-white border border-teal-200 hover:border-teal-400 hover:shadow-xs transition flex items-center justify-between cursor-pointer"
                  >
                    <div>
                      <span className="font-bold text-slate-800 block">Super Administrator (Utama)</span>
                      <p className="text-[10px] text-slate-500">superadmin@smk.sch.id / Pass: admin123</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#00695C] text-white">
                      Pilih
                    </span>
                  </button>
                  <p className="text-[10px] text-slate-400 italic px-1 pt-1">
                    💡 Akun Siswa, Guru, dan Mentor DUDI dapat Anda daftarkan atau lihat melalui menu Master Data setelah masuk sebagai Super Admin.
                  </p>
                </div>
              )}
            </div>
          </div>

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
