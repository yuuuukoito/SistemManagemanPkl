import './globals.css';
import { AuthProvider } from '@/lib/authContext';
import { ToastProvider } from '@/lib/toastContext';
import { ThemeProvider } from '@/lib/themeContext';

export const metadata = {
  title: 'Sistem Manajemen PKL Siswa - SMK RPL Digital Platform',
  description: 'Platform Digital Terintegrasi untuk Pengelolaan, Monitoring, Penilaian, dan Pelaporan Praktik Kerja Lapangan Siswa SMK.',
  manifest: '/manifest.json',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('pantau_theme');
      if (saved === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.style.colorScheme = 'dark';
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.style.colorScheme = 'light';
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-slate-50 dark:bg-[#091210] antialiased font-sans transition-colors duration-200" suppressHydrationWarning>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>{children}</ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

