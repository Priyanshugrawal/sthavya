import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import { SthavyaProvider } from '@/lib/store';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'STHAVYA — Smart P2P Residential Parking Marketplace',
  description:
    'Book verified residential driveways in Bhilai, Durg, and Raipur. Real-time GPS map, interactive 3D bay selection, dynamic pricing, QR/OTP gate access, and automated split payouts.',
  manifest: '/manifest.json',
  icons: {
    icon: '/assets/Sthavya_Logo.png',
    apple: '/assets/Sthavya_Logo.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'STHAVYA',
  },
};

export const viewport: Viewport = {
  themeColor: '#1E32B8',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <head>
        <link rel="icon" type="image/png" href="/assets/Sthavya_Logo.png" />
        <link rel="apple-touch-icon" href="/assets/Sthavya_Logo.png" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="font-sans antialiased bg-slate-50 text-sthavya-ink">
        <SthavyaProvider>{children}</SthavyaProvider>
      </body>
    </html>
  );
}
