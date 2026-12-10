'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, UserRole } from '@/lib/authContext';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { Loader2 } from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = React.useState<boolean>(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (allowedRoles && !allowedRoles.includes(user.role)) {
        if (user.role === 'SUPER_ADMIN' || user.role === 'ADMIN_PKL') {
          router.replace('/admin/dashboard');
        } else if (user.role === 'STUDENT') {
          router.replace('/siswa/dashboard');
        } else if (user.role === 'TEACHER') {
          router.replace('/guru/dashboard');
        } else if (user.role === 'COMPANY_SUPERVISOR') {
          router.replace('/industri/dashboard');
        } else {
          router.replace('/login');
        }
      }
    }
  }, [user, loading, allowedRoles, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#042f2c] text-white gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-teal-400" />
        <p className="text-xs font-semibold text-teal-200">Memuat data PantauPKL...</p>
      </div>
    );
  }

  if (!user || (allowedRoles && !allowedRoles.includes(user.role))) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#042f2c] text-white gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-teal-400" />
        <p className="text-xs font-semibold text-teal-200">Mengarahkan ke halaman...</p>
      </div>
    );
  }

  const isSuperAdminOrAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN_PKL';

  return (
    <div className="h-screen w-full flex flex-col bg-[#F4F8F6] dark:bg-[#091210] text-slate-900 dark:text-slate-100 overflow-hidden print:h-auto print:bg-white print:text-slate-900 print:overflow-visible transition-colors duration-200">
      <div className="no-print">
        <Navbar
          onToggleSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          isMobileSidebarOpen={isMobileSidebarOpen}
        />
      </div>
      <div className="flex flex-1 overflow-hidden relative print:overflow-visible print:block">
        <div className="no-print">
          <Sidebar
            isOpenMobile={isMobileSidebarOpen}
            onCloseMobile={() => setIsMobileSidebarOpen(false)}
          />
        </div>
        <main
          className={`flex-1 p-3 sm:p-6 md:p-8 overflow-y-auto w-full max-w-[1600px] mx-auto print:p-0 print:overflow-visible print:max-w-none ${
            isSuperAdminOrAdmin ? 'pb-6 md:pb-8' : 'pb-20 md:pb-8'
          }`}
        >
          {children}
        </main>
      </div>

      {/* Bottom Navigation for mobile view (non-admin roles) */}
      {!isSuperAdminOrAdmin && (
        <div className="no-print">
          <MobileBottomNav />
        </div>
      )}
    </div>
  );
};
