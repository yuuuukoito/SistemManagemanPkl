'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (user.role === 'SUPER_ADMIN' || user.role === 'ADMIN_PKL') {
        router.replace('/admin/dashboard');
      } else if (user.role === 'STUDENT') {
        router.replace('/siswa/dashboard');
      } else if (user.role === 'TEACHER') {
        router.replace('/guru/dashboard');
      } else if (user.role === 'COMPANY_SUPERVISOR') {
        router.replace('/industri/dashboard');
      }
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white gap-4 p-6">
      <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
      </div>
      <div className="text-center space-y-1">
        <p className="text-sm font-semibold text-slate-200">Mengarahkan ke Portal PKL...</p>
        <p className="text-xs text-slate-400">Mohon tunggu sebentar atau klik tombol di bawah</p>
      </div>
      <Link
        href="/login"
        className="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-indigo-600/30"
      >
        Buka Halaman Login <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}

