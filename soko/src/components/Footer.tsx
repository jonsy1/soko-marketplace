import Link from 'next/link';

const SHOP_LINKS = [
  { href: '/', label: 'Marketplace' },
  { href: '/categories', label: 'Categories' },
  { href: '/nearby', label: 'Shops Near You' },
  { href: '/buyer-tools', label: 'Buyer Tools' },
  { href: '/services', label: 'Huduma za Kampuni' },
];

const SELL_LINKS = [
  { href: '/register-business', label: 'Open a shop' },
  { href: '/dashboard/business/billing', label: 'Promote your products' },
  { href: '/services/new', label: 'Advertise your company' },
];

const HELP_LINKS = [
  { href: '/contact', label: 'Contact us' },
  { href: '/about', label: 'About us' },
  { href: '/terms', label: 'Terms of Service' },
  { href: '/privacy', label: 'Privacy Policy' },
];

function LinkColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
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
  return (
    <footer className="bg-[#1E40AF] text-white/85 text-sm mt-16 border-t-4 border-[#F97316]">
      <div className="max-w-6xl mx-auto px-4 pt-12 pb-28 md:pb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <p className="font-display font-bold text-2xl text-white tracking-tight">
              SOKO<span className="text-[#F97316]">.</span>
            </p>
            <p className="mt-3 text-white/85 leading-relaxed">
              Find any business, any product.
            </p>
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

          <LinkColumn title="Shop" links={SHOP_LINKS} />
          <LinkColumn title="Sell" links={SELL_LINKS} />
          <LinkColumn title="Help" links={HELP_LINKS} />
        </div>

        <div className="mt-10 pt-6 border-t border-white/20 text-center text-xs text-white/70">
          © {new Date().getFullYear()} Soko. Made in Tanzania.
        </div>
      </div>
    </footer>
  );
}