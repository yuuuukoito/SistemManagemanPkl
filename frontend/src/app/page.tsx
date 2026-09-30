'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { Loader2 } from 'lucide-react';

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
    <div className="min-h-screen bg-[#042f2c] flex flex-col items-center justify-center p-6 text-white">
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-2xl font-black mb-4 shadow-lg shadow-emerald-950/40"
        style={{ background: 'linear-gradient(135deg, #10B981 0%, #0D9488 50%, #00695C 100%)' }}
      >
        <span className="flex items-baseline">
          P<span className="w-1.5 h-1.5 rounded-full bg-white ml-0.5 mb-1 inline-block"></span>
        </span>
      </div>
      <div className="flex items-center gap-2.5 text-teal-200 text-sm font-semibold">
        <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
        <span>Memuat PantauPKL...</span>
      </div>
    </div>
  );
}



