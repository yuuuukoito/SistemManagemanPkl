'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/authContext';
import { Lock, Mail, ArrowRight, Loader2, Sparkles, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const result = await login(identifier, password);
    if (!result.success) {
      setErrorMessage(result.message || 'Email/Username atau password salah.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Left Branding Showcase */}
      <div className="lg:w-1/2 p-8 lg:p-16 flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Portal Resmi PKL SMK Rekayasa Perangkat Lunak
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Sistem Manajemen <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-300 to-sky-400">
              Praktik Kerja Lapangan
            </span>
          </h1>
          <p className="text-slate-400 text-sm mt-4 max-w-lg leading-relaxed">
            Platform digital terintegrasi untuk pengelolaan penempatan industri, absensi web real-time, pengisian jurnal harian, monitoring guru pembimbing, dan penilaian terpadu.
          </p>
        </div>

        {/* Info Box */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm relative z-10 space-y-2">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs">
            <ShieldCheck className="w-4 h-4" /> Akses Masuk Multi-Pengguna
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Gunakan akun resmi yang telah didaftarkan oleh Administrator Sekolah (Siswa, Guru Pembimbing, atau Pembimbing Industri DUDI).
          </p>
        </div>

        <div className="text-xs text-slate-500 relative z-10">
          © 2026 SMK Rekayasa Perangkat Lunak. Seluruh Hak Cipta Dilindungi.
        </div>
      </div>

      {/* Right Official Login Form */}
      <div className="lg:w-1/2 p-8 lg:p-16 flex flex-col justify-center max-w-md mx-auto w-full">
        <div className="w-full">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white tracking-tight">Masuk ke Akun</h2>
            <p className="text-xs text-slate-400 mt-1.5">
              Silakan masukkan email/username dan kata sandi Anda untuk melanjutkan ke portal.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Email atau Username (NIS / NIP)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="contoh: ahmad.fauzi@siswa.smk.sch.id atau 21001"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Kata Sandi (Password)
                </label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi Anda"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 cursor-pointer disabled:opacity-50 mt-2"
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

          {/* Bantuan & Info */}
          <div className="mt-8 pt-6 border-t border-slate-800 text-center">
            <p className="text-xs text-slate-500">
              Lupa kata sandi atau kendala login? <br />
              <span className="text-slate-400">Hubungi Administrator PKL / Guru Pembimbing di sekolah.</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
