import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { PwaRegistrar } from '@/components/PwaRegistrar';
import { SiRuangProvider } from '@/context/SiRuangContext';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SiRuang USTI — Sistem Informasi & Booking Ruang Kelas',
  description:
    'Aplikasi Progressive Web App pemantauan ketersediaan ruang kelas real-time, deteksi bentrok jadwal otomatis, dan QR Check-in Universitas Sains dan Teknologi Indonesia.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'SiRuang',
  },
  icons: {
    icon: [
      { url: '/favicon.png?v=4', sizes: '64x64', type: 'image/png' },
      { url: '/icons/icon-192.png?v=4', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: [{ url: '/favicon.png?v=4', type: 'image/png' }],
    apple: [{ url: '/icons/icon-192.png?v=4', sizes: '192x192', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#0F3D6E',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased">
        <PwaRegistrar />
        <SiRuangProvider>{children}</SiRuangProvider>
      </body>
    </html>
  );
}
