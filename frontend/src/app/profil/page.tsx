import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { serverApi } from '@/lib/serverApi';
import { ProfilFormClient } from './ProfilFormClient';

export default async function ProfilPage() {
  // Pre-fetch profile data directly on the server before rendering (SSR)
  const res = await serverApi.get('/auth/me');
  const initialUser = res.success ? res.data : null;

  return (
    <DashboardLayout>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Pengaturan Profil & Akun</h1>
          <p className="text-xs text-slate-500 mt-1">
            Kelola identitas akun Anda, nomor kontak WhatsApp, dan perbarui kata sandi untuk keamanan.
          </p>
        </div>

        <ProfilFormClient initialUser={initialUser} />
      </div>
    </DashboardLayout>
  );
}
