'use client';

import Link from 'next/link';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    overview: 'Overview',
    products: 'Products',
    orders: 'Orders',
    analytics: 'Analytics',
    promote: 'Promote',
    wallet: 'Wallet',
    settings: 'Store settings',
  },
  sw: {
    overview: 'Muhtasari',
    products: 'Bidhaa',
    orders: 'Oda',
    analytics: 'Takwimu',
    promote: 'Tangaza',
    wallet: 'Salio',
    settings: 'Mipangilio ya duka',
  },
};

export default function BusinessDashboardLayout({ children }: { children: React.ReactNode }) {
  const { lang } = useTranslation();
  const x = TEXT[lang];

  return (
    <div>
      <div className="bg-white border-b border-night/10">
        <div className="max-w-6xl mx-auto px-4 flex gap-6 text-sm font-medium overflow-x-auto">
          <Link href="/dashboard/business" className="py-4 hover:text-teal-600 whitespace-nowrap">
            {x.overview}
          </Link>
          <Link href="/dashboard/business/products" className="py-4 hover:text-teal-600 whitespace-nowrap">
            {x.products}
          </Link>
          <Link href="/dashboard/business/orders" className="py-4 hover:text-teal-600 whitespace-nowrap">
            {x.orders}
          </Link>
          <Link href="/dashboard/business/analytics" className="py-4 hover:text-teal-600 whitespace-nowrap">
            {x.analytics}
          </Link>
          <Link href="/dashboard/business/billing" className="py-4 font-semibold text-clay-500 hover:text-clay-600 whitespace-nowrap">
            {x.promote}
          </Link>
          <Link href="/dashboard/business/wallet" className="py-4 hover:text-teal-600 whitespace-nowrap">
            {x.wallet}
          </Link>
          <Link href="/dashboard/business/settings" className="py-4 hover:text-teal-600 whitespace-nowrap">
            {x.settings}
          </Link>
        </div>
      </div>
      {children}
    </div>
  );
}