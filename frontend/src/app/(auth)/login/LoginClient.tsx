'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import {
  Lock,
  User,
  Loader2,
  Eye,
  EyeOff,
  HelpCircle,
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
      setErrorMessage(result.message || 'Username atau kata sandi salah.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen min-h-dvh bg-[#042f2c] flex flex-col justify-center items-center py-8 sm:py-12 px-4 sm:px-6 relative overflow-y-auto select-none">
      {/* Subtle background ambient lights */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[550px] h-[300px] bg-gradient-to-b from-teal-500/15 via-emerald-600/5 to-transparent blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-20 right-0 w-60 sm:w-72 h-60 sm:h-72 bg-teal-700/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Login Wrapper */}
      <div className="w-full max-w-[390px] sm:max-w-[420px] relative z-10 my-auto">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-5 sm:mb-6">
          <div
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-white text-xl sm:text-2xl font-black shadow-lg shadow-emerald-950/40 mb-2.5 sm:mb-3"
            style={{
              background: 'linear-gradient(135deg, #10B981 0%, #0D9488 50%, #00695C 100%)',
              border: '1.5px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            <span className="flex items-baseline">
              P<span className="w-1.5 h-1.5 rounded-full bg-white ml-0.5 mb-0.5 inline-block"></span>
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-tight">
            Pantau<span className="text-teal-400">PKL</span>
          </h1>
        </div>

        {/* Card Form */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 md:p-8 shadow-2xl border border-teal-900/20">
          <div className="mb-5 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">Masuk</h2>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-4 sm:mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in duration-150">
              <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0"></div>
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Input 1: NISN / Username */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                NISN / Username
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
                  placeholder="Masukkan NISN atau username"
                  className="w-full pl-10 pr-4 py-3 sm:py-2.5 text-base sm:text-sm border border-slate-200 rounded-xl bg-slate-50/60 focus:bg-white focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10 transition font-medium text-slate-800 placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Input 2: Kata Sandi */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Kata Sandi
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs font-bold text-teal-700 hover:text-teal-800 hover:underline transition p-1 -mr-1 cursor-pointer"
                >
                  Lupa sandi?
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
                  placeholder="Masukkan kata sandi"
                  className="w-full pl-10 pr-11 py-3 sm:py-2.5 text-base sm:text-sm border border-slate-200 rounded-xl bg-slate-50/60 focus:bg-white focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10 transition font-medium text-slate-800 placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer select-none py-1">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300 cursor-pointer accent-teal-700"
                />
                <span className="text-xs text-slate-600 font-medium">Ingat saya</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[46px] py-3 sm:py-2.5 px-4 rounded-xl text-sm font-bold text-white transition flex items-center justify-center gap-2 shadow-md shadow-teal-950/20 active:scale-98 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #00897B 0%, #00695C 100%)',
              }}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <span>Masuk</span>
              )}
            </button>
          </form>
        </div>

        {/* Minimalist Bottom Help Link */}
        <div className="mt-4 sm:mt-5 text-center text-xs text-teal-100/60 pb-2">
          Kendala login?{' '}
          <button
            type="button"
            onClick={() => setShowForgotModal(true)}
            className="font-bold text-teal-300 hover:text-teal-200 hover:underline p-1 cursor-pointer"
          >
            Hubungi Admin
          </button>
        </div>
      </div>

      {/* Modal Bantuan Lupa Sandi */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-2xl max-w-sm w-full p-5 sm:p-6 text-slate-800 relative space-y-4 my-auto">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-[#00695C] border border-teal-200/60 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 leading-tight">Bantuan Akun</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">Admin PKL Sekolah</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 cursor-pointer -mr-1 -mt-1"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Jika lupa kata sandi atau akun bermasalah, silakan hubungi <b>Admin PKL Sekolah</b> melalui WhatsApp:
            </p>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Nomor WhatsApp:</span>
              <span className="font-mono font-bold text-[#00695C] text-sm">{adminPhone}</span>
            </div>

            <div className="space-y-2 pt-1">
              <a
                href={getWaLink('Halo Admin PKL, saya mengalami kendala login akun PantauPKL. Mohon bantuan reset kata sandi. Terima kasih.')}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl text-xs font-bold text-white transition flex items-center justify-center gap-2 shadow-sm cursor-pointer hover:opacity-95"
                style={{
                  background: 'linear-gradient(135deg, #00695C 0%, #004D40 100%)',
                }}
              >
                <Phone className="w-4 h-4" /> Hubungi via WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-full min-h-[40px] py-2 px-4 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
