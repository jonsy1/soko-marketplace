'use client';

import Link from 'next/link';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    tagline: 'Find any business, any product.',
    shop: 'Shop',
    sell: 'Sell',
    help: 'Help',
    marketplace: 'Marketplace',
    categories: 'Categories',
    nearby: 'Shops Near You',
    buyerTools: 'Buyer Tools',
    companyServices: 'Company Services',
    openShop: 'Open a shop',
    promote: 'Promote your products',
    advertise: 'Advertise your company',
    affiliate: 'Affiliate program',
    contact: 'Contact us',
    about: 'About us',
    terms: 'Terms of Service',
    privacy: 'Privacy Policy',
    madeIn: 'Made in Tanzania.',
  },
  sw: {
    tagline: 'Pata biashara yoyote, bidhaa yoyote.',
    shop: 'Nunua',
    sell: 'Uza',
    help: 'Msaada',
    marketplace: 'Soko',
    categories: 'Kategoria',
    nearby: 'Maduka Karibu Nawe',
    buyerTools: 'Zana za Mnunuzi',
    companyServices: 'Huduma za Kampuni',
    openShop: 'Fungua duka',
    promote: 'Tangaza bidhaa zako',
    advertise: 'Tangaza kampuni yako',
    affiliate: 'Mpango wa Affiliate',
    contact: 'Wasiliana nasi',
    about: 'Kuhusu sisi',
    terms: 'Masharti ya Huduma',
    privacy: 'Sera ya Faragha',
    madeIn: 'Imetengenezwa Tanzania.',
  },
};

type LinkItem = { href: string; label: string };

function LinkColumn({ title, links }: { title: string; links: LinkItem[] }) {
  return (
    <div>
      <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFA366] mb-4">{title}</h3>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-white/85 hover:text-[#FFA366] transition">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const { lang } = useTranslation();
  const x = TEXT[lang];

  const shopLinks: LinkItem[] = [
    { href: '/', label: x.marketplace },
    { href: '/categories', label: x.categories },
    { href: '/nearby', label: x.nearby },
    { href: '/buyer-tools', label: x.buyerTools },
    { href: '/services', label: x.companyServices },
  ];

  const sellLinks: LinkItem[] = [
    { href: '/register-business', label: x.openShop },
    { href: '/dashboard/business/billing', label: x.promote },
    { href: '/services/new', label: x.advertise },
    { href: '/affiliate', label: x.affiliate },
  ];

  const helpLinks: LinkItem[] = [
    { href: '/contact', label: x.contact },
    { href: '/about', label: x.about },
    { href: '/terms', label: x.terms },
    { href: '/privacy', label: x.privacy },
  ];

  return (
    <footer className="bg-[#1E40AF] text-white/85 text-sm mt-16 border-t-4 border-[#F97316]">
      <div className="max-w-6xl mx-auto px-4 pt-12 pb-28 md:pb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <p className="font-display font-bold text-2xl text-white tracking-tight">
              SOKO<span className="text-[#F97316]">.</span>
            </p>
            <p className="mt-3 text-white/85 leading-relaxed">{x.tagline}</p>
            <Link
              href="https://www.instagram.com/sokotz.0"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-4 text-white hover:text-[#FFA366] transition"
            >
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#F97316] text-white">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
                </svg>
              </span>
              @sokotz.0
            </Link>
          </div>

          <LinkColumn title={x.shop} links={shopLinks} />
          <LinkColumn title={x.sell} links={sellLinks} />
          <LinkColumn title={x.help} links={helpLinks} />
        </div>

        <div className="mt-10 pt-6 border-t border-white/20 text-center text-xs text-white/70">
          © {new Date().getFullYear()} Soko. {x.madeIn}
        </div>
      </div>
    </footer>
  );
}