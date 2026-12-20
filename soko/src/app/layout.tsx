import type { Metadata, Viewport } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Providers from '@/components/Providers';
import { LanguageProvider } from '@/components/LanguageProvider';
import RegisterSW from '@/components/RegisterSW';
import BottomNav from '@/components/BottomNav';
import PushNotifications from '@/components/PushNotifications';
import Footer from '@/components/Footer';
import HelpBot from '@/components/HelpBot';
import RefCapture from '@/components/RefCapture';

export const metadata: Metadata = {
  title: 'Soko — Find any business, any product, anywhere',
  description:
    'Soko is a marketplace platform where Tanzanian businesses open a digital storefront and customers discover products from every shop in one search.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Soko',
  },
  icons: {
    icon: '/icon-192.png',
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#2F6FED',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <LanguageProvider>
            <RegisterSW />
            <PushNotifications />
            <RefCapture />
            <Navbar />
            <main className="min-h-[calc(100vh-64px)] pb-16 md:pb-0">{children}</main>
            <Footer />
            <BottomNav />
            <HelpBot />
          </LanguageProvider>
        </Providers>
      </body>
    </html>
  );
}