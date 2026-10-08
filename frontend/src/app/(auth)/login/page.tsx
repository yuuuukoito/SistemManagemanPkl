import React from 'react';
import { serverApi } from '@/lib/serverApi';
import { LoginClient } from './LoginClient';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  let initialAdminPhone = '081392950231';
  try {
    const res = await serverApi.get('/auth/admin-contact');
    if (res.success && res.data?.phone) {
      initialAdminPhone = res.data.phone;
    }
  } catch (err) {
    // Graceful fallback
  }

  return <LoginClient initialAdminPhone={initialAdminPhone} />;
}
