import './globals.css';
import { AuthProvider } from '@/lib/authContext';
import { ToastProvider } from '@/lib/toastContext';

export const metadata = {
  title: 'Sistem Manajemen PKL Siswa - SMK RPL Digital Platform',
  description: 'Platform Digital Terintegrasi untuk Pengelolaan, Monitoring, Penilaian, dan Pelaporan Praktik Kerja Lapangan Siswa SMK.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 antialiased font-sans">
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

