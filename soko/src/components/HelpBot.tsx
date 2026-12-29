'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/components/LanguageProvider';

type Role = 'buyer' | 'seller' | 'affiliate';
type L = { en: string; sw: string };
type Item = { q: L; a: L; href?: string; link?: L };

const ROLE_KEY = 'soko-helper-role';

const UI = {
  en: {
    open: 'Help',
    close: 'Close',
    title: 'Soko Guide',
    welcome: 'Welcome to Soko! What would you like to do?',
    buyer: 'I want to buy',
    seller: 'I want to sell',
    affiliate: 'I want to be an Affiliate',
    pickBuyer: 'Great! What would you like to know as a buyer?',
    pickSeller: 'Great! What would you like to know as a seller?',
    pickAffiliate: 'Great! What would you like to know as an affiliate?',
    back: 'Back to questions',
    change: 'Change my answer',
    go: 'Open page',
  },
  sw: {
    open: 'Msaada',
    close: 'Funga',
    title: 'Mwongozo wa Soko',
    welcome: 'Karibu Soko! Ungependa kufanya nini?',
    buyer: 'Nataka kununua',
    seller: 'Nataka kuuza',
    affiliate: 'Nataka kuwa Affiliate',
    pickBuyer: 'Vizuri! Ungependa kujua nini kama mnunuzi?',
    pickSeller: 'Vizuri! Ungependa kujua nini kama muuzaji?',
    pickAffiliate: 'Vizuri! Ungependa kujua nini kama affiliate?',
    back: 'Rudi kwenye maswali',
    change: 'Badilisha jibu langu',
    go: 'Fungua ukurasa',
  },
};

const BUYER: Item[] = [
  {
    q: { en: 'How do I find a product?', sw: 'Ninawezaje kutafuta bidhaa?' },
    a: {
      en: 'Use the search bar at the top and type the product name. You can also browse by category. Results show the same product from different shops, so you can compare prices.',
      sw: 'Tumia kisanduku cha utafutaji juu na uandike jina la bidhaa. Unaweza pia kuangalia kwa aina za bidhaa. Matokeo yanaonyesha bidhaa ileile kutoka maduka tofauti, ili ulinganishe bei.',
    },
    href: '/categories',
    link: { en: 'Browse categories', sw: 'Angalia aina za bidhaa' },
  },
  {
    q: { en: 'How do I place an order?', sw: 'Ninawezaje kuweka oda?' },
    a: {
      en: 'Open a product, add it to your cart, then go to checkout. Choose pickup or delivery and press Place Order. You need to be logged in. The seller will be notified right away.',
      sw: 'Fungua bidhaa, iweke kwenye kapu, kisha nenda kwenye kukamilisha oda. Chagua kuchukua mwenyewe au kuletewa, kisha bonyeza Weka Oda. Lazima uwe umeingia kwenye akaunti. Muuzaji atajulishwa mara moja.',
    },
    href: '/cart',
    link: { en: 'Open my cart', sw: 'Fungua kapu langu' },
  },
  {
    q: { en: 'How do I pay?', sw: 'Ninalipaje?' },
    a: {
      en: 'There is no online payment yet. You agree on payment with the seller, usually when you pick up or receive your order.',
      sw: 'Bado hakuna malipo ya mtandaoni. Mnakubaliana malipo na muuzaji, kwa kawaida unapochukua au kupokea oda yako.',
    },
  },
  {
    q: { en: 'How do I cancel an order?', sw: 'Ninawezaje kughairi oda?' },
    a: {
      en: 'Go to My Orders, open the order and press Cancel order, then choose a reason. You can cancel only while the order is still New. After the seller confirms it, contact the seller directly.',
      sw: 'Nenda kwenye Oda Zangu, fungua oda kisha bonyeza Ghairi oda na uchague sababu. Unaweza kughairi tu ikiwa oda bado ni Mpya. Muuzaji akishaithibitisha, wasiliana naye moja kwa moja.',
    },
    href: '/orders',
    link: { en: 'My orders', sw: 'Oda zangu' },
  },
  {
    q: { en: 'How do I find shops near me?', sw: 'Ninawezaje kupata maduka karibu nami?' },
    a: {
      en: 'Open Shops Near You. Allow location access and you will see shops on the map, sorted by distance. Tap a shop to call, message on WhatsApp or get directions.',
      sw: 'Fungua Maduka Karibu Nawe. Ruhusu eneo lako nawe utaona maduka kwenye ramani, yakipangwa kwa umbali. Bonyeza duka kupiga simu, kuandika WhatsApp au kupata maelekezo.',
    },
    href: '/nearby',
    link: { en: 'Shops near you', sw: 'Maduka karibu nawe' },
  },
  {
    q: { en: 'How do price alerts work?', sw: 'Tahadhari za bei zinafanyaje kazi?' },
    a: {
      en: 'Tap the heart on a product to save it to your wishlist. If the price drops, you get an email.',
      sw: 'Bonyeza ikoni ya moyo kwenye bidhaa ili kuihifadhi kwenye orodha ya matamanio. Bei ikishuka, utapata barua pepe.',
    },
    href: '/buyer-tools/wishlist',
    link: { en: 'My wishlist', sw: 'Orodha yangu ya matamanio' },
  },
  {
    q: { en: 'How do I contact a seller?', sw: 'Ninawezaje kuwasiliana na muuzaji?' },
    a: {
      en: 'Open the shop from Shops Near You or a product page. You can call, send a text or message the shop on WhatsApp.',
      sw: 'Fungua duka kupitia Maduka Karibu Nawe au ukurasa wa bidhaa. Unaweza kupiga simu, kutuma ujumbe mfupi au kuandika WhatsApp.',
    },
    href: '/nearby',
    link: { en: 'Find a shop', sw: 'Tafuta duka' },
  },
  {
    q: { en: 'How does the affiliate program work?', sw: 'Mpango wa Affiliate unafanyaje kazi?' },
    a: {
      en: 'Log in and open the Affiliate page to get your code and link, then share it. The code is remembered for 30 days. Commission is recorded when an order is delivered and waits 7 days. You can request a payout from TZS 10,000.',
      sw: 'Ingia kwenye akaunti na ufungue ukurasa wa Affiliate kupata kodi na kiungo chako, kisha ukishiriki. Kodi inakumbukwa kwa siku 30. Kamisheni inarekodiwa oda ikiwasilishwa na inasubiri siku 7. Unaweza kuomba malipo kuanzia TZS 10,000.',
    },
    href: '/affiliate',
    link: { en: 'Get my link', sw: 'Pata kiungo changu' },
  },
];

const SELLER: Item[] = [
  {
    q: { en: 'How do I open a shop?', sw: 'Ninawezaje kufungua duka?' },
    a: {
      en: 'Create an account or log in, then register your business with its name, location and phone number. Your shop can then add products.',
      sw: 'Fungua akaunti au ingia, kisha sajili biashara yako kwa jina, eneo na namba ya simu. Baada ya hapo duka lako linaweza kuweka bidhaa.',
    },
    href: '/register-business',
    link: { en: 'Open a shop', sw: 'Fungua duka' },
  },
  {
    q: { en: 'How do I add a product?', sw: 'Ninawezaje kuweka bidhaa?' },
    a: {
      en: 'Go to your shop dashboard, open Products and press add. Enter the name, price, stock quantity and a clear photo. Good photos sell more.',
      sw: 'Nenda kwenye dashboard ya duka lako, fungua Bidhaa kisha bonyeza kuongeza. Weka jina, bei, idadi ya stock na picha iliyo wazi. Picha nzuri huuza zaidi.',
    },
    href: '/dashboard/business/products',
    link: { en: 'My products', sw: 'Bidhaa zangu' },
  },
  {
    q: { en: 'How do I manage orders?', sw: 'Ninasimamiaje oda?' },
    a: {
      en: 'New orders appear in your Orders page and you also get an email and a notification. Confirm the order, then move it to processing, ready and delivered. If you reject an order, give a reason and the stock returns automatically.',
      sw: 'Oda mpya zinaonekana kwenye ukurasa wa Oda, na pia unapata barua pepe na arifa. Thibitisha oda, kisha ipeleke hatua kwa hatua hadi tayari na imewasilishwa. Ukikataa oda, andika sababu na stock inarudi yenyewe.',
    },
    href: '/dashboard/business/orders',
    link: { en: 'My orders', sw: 'Oda za duka langu' },
  },
  {
    q: { en: 'How do I update my stock?', sw: 'Ninabadilishaje stock?' },
    a: {
      en: 'Open the Stock page in your dashboard, or edit the product and change the quantity. Stock goes down automatically when an order is placed.',
      sw: 'Fungua ukurasa wa Stock kwenye dashboard yako, au hariri bidhaa na ubadilishe idadi. Stock hupungua yenyewe oda inapowekwa.',
    },
    href: '/dashboard/business/stock',
    link: { en: 'Stock', sw: 'Stock' },
  },
  {
    q: { en: 'How do I set a discount?', sw: 'Ninawekaje punguzo?' },
    a: {
      en: 'Open the product from your products list, press Edit and set the discount percent. Buyers will see the new price.',
      sw: 'Fungua bidhaa kutoka orodha ya bidhaa zako, bonyeza Hariri kisha uweke asilimia ya punguzo. Wanunuzi wataona bei mpya.',
    },
    href: '/dashboard/business/products',
    link: { en: 'My products', sw: 'Bidhaa zangu' },
  },
  {
    q: { en: 'How do I promote my products?', sw: 'Ninatangazaje bidhaa zangu?' },
    a: {
      en: 'Boost makes a product show up more often. Featured places it in the main banner on the homepage. Open the Promote page to see the options and contact us on WhatsApp.',
      sw: 'Boost huifanya bidhaa ionekane mara nyingi zaidi. Featured huiweka kwenye bango kuu la ukurasa wa mwanzo. Fungua ukurasa wa Tangaza kuona chaguo na uwasiliane nasi kwa WhatsApp.',
    },
    href: '/dashboard/business/billing',
    link: { en: 'Promote my products', sw: 'Tangaza bidhaa zangu' },
  },
  {
    q: { en: 'Can I advertise my company?', sw: 'Naweza kutangaza kampuni yangu?' },
    a: {
      en: 'Yes. Submit your company on the Company Services page. We review it before it appears publicly.',
      sw: 'Ndiyo. Tuma kampuni yako kwenye ukurasa wa Huduma za Kampuni. Tunaikagua kabla ya kuonekana kwa umma.',
    },
    href: '/services/new',
    link: { en: 'Advertise my company', sw: 'Tangaza kampuni yangu' },
  },
  {
    q: { en: 'How does affiliate commission affect me?', sw: 'Kamisheni ya Affiliate inanihusu vipi?' },
    a: {
      en: 'Edit a product to set a commission of 3 to 10 percent. When an affiliate sale is delivered, the commission is taken from your Soko wallet after 7 days. If your balance is too low, it stays pending.',
      sw: 'Hariri bidhaa ili uweke kamisheni ya asilimia 3 hadi 10. Mauzo ya affiliate yakiwasilishwa, kamisheni inakatwa kwenye salio lako la Soko baada ya siku 7. Salio likiwa halitoshi, inabaki inasubiri.',
    },
    href: '/dashboard/business/wallet',
    link: { en: 'My wallet', sw: 'Salio langu' },
  },
];

const AFFILIATE: Item[] = [
  {
    q: { en: 'How do I get my link?', sw: 'Ninapataje kiungo changu?' },
    a: {
      en: 'Log in and open the Affiliate page. You will see your code and link. Copy the link and share it on WhatsApp, Instagram or anywhere else.',
      sw: 'Ingia kwenye akaunti na ufungue ukurasa wa Affiliate. Utaona kodi na kiungo chako. Nakili kiungo na ukishiriki WhatsApp, Instagram au kwingine.',
    },
    href: '/affiliate',
    link: { en: 'Get my link', sw: 'Pata kiungo changu' },
  },
  {
    q: { en: 'How do I earn commission?', sw: 'Ninapataje kamisheni?' },
    a: {
      en: 'Your code is remembered for 30 days after someone opens your link. Commission is recorded when the order is delivered, then waits 7 days. You receive 70 percent of the commission the seller set.',
      sw: 'Kodi yako inakumbukwa kwa siku 30 baada ya mtu kufungua kiungo chako. Kamisheni inarekodiwa oda ikiwasilishwa, kisha inasubiri siku 7. Unapata asilimia 70 ya kamisheni aliyoweka muuzaji.',
    },
  },
  {
    q: { en: 'When can I withdraw?', sw: 'Nitatoa pesa lini?' },
    a: {
      en: 'When your available commission reaches TZS 10,000, open the Affiliate page, enter your mobile money number and press Request payout. We pay by mobile money. You can have one waiting request at a time.',
      sw: 'Kamisheni iliyo tayari ikifika TZS 10,000, fungua ukurasa wa Affiliate, andika namba yako ya pesa za simu kisha bonyeza Omba malipo. Tunalipa kwa pesa za simu. Unaweza kuwa na ombi moja linalosubiri kwa wakati mmoja.',
    },
    href: '/affiliate',
    link: { en: 'Request payout', sw: 'Omba malipo' },
  },
];

export default function HelpBot() {
  const { lang } = useTranslation();
  const pathname = usePathname();
  const t = UI[lang];
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ROLE_KEY);
      if (saved === 'buyer' || saved === 'seller' || saved === 'affiliate') setRole(saved);
    } catch {}
  }, []);

  function chooseRole(r: Role) {
    setRole(r);
    setPicked(null);
    try {
      window.localStorage.setItem(ROLE_KEY, r);
    } catch {}
  }

  function resetRole() {
    setRole(null);
    setPicked(null);
    try {
      window.localStorage.removeItem(ROLE_KEY);
    } catch {}
  }

  // Not shown on seller/admin dashboards or during checkout.
  if (pathname?.startsWith('/dashboard') || pathname?.startsWith('/checkout')) return null;

  const items = role === 'seller' ? SELLER : role === 'affiliate' ? AFFILIATE : BUYER;
  const current = picked !== null ? items[picked] : null;
  const pickText = role === 'seller' ? t.pickSeller : role === 'affiliate' ? t.pickAffiliate : t.pickBuyer;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        aria-label={t.open}
        className="fixed right-3 bottom-20 md:bottom-6 z-40 flex flex-col items-center transition hover:scale-105"
      >
        <img src="/helpbot.png" alt="" width={64} height={64} className="w-16 h-16 drop-shadow-lg" />
        <span className="-mt-1 rounded-full bg-[#F97316] text-white text-[11px] font-semibold px-3 py-0.5 shadow">
          {t.open}
        </span>
      </button>
    );
  }

  return (
    <div className="fixed right-4 bottom-20 md:bottom-6 z-50 w-[calc(100%-2rem)] sm:w-96 max-h-[70vh] flex flex-col rounded-2xl bg-white shadow-2xl border border-night/10 overflow-hidden">
      <div className="flex items-center justify-between bg-[#1E40AF] text-white px-4 py-3 shrink-0">
        <div className="flex items-center gap-2">
          <img src="/helpbot.png" alt="" width={28} height={28} className="w-7 h-7" />
          <p className="font-semibold text-sm">{t.title}</p>
        </div>
        <button onClick={() => setOpen(false)} aria-label={t.close} className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/15">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="p-4 overflow-y-auto">
        {role === null && (
          <div>
            <p className="text-sm text-night mb-4">{t.welcome}</p>
            <div className="grid gap-2">
              <button onClick={() => chooseRole('buyer')} className="w-full rounded-xl bg-[#1E40AF] text-white text-sm font-semibold py-3 hover:opacity-90 transition">
                {t.buyer}
              </button>
              <button onClick={() => chooseRole('seller')} className="w-full rounded-xl bg-[#F97316] text-white text-sm font-semibold py-3 hover:opacity-90 transition">
                {t.seller}
              </button>
              <button onClick={() => chooseRole('affiliate')} className="w-full rounded-xl border-2 border-[#F97316] text-[#F97316] text-sm font-semibold py-3 hover:bg-[#F97316]/10 transition">
                {t.affiliate}
              </button>
            </div>
          </div>
        )}

        {role !== null && current === null && (
          <div>
            <p className="text-sm text-night mb-3">{pickText}</p>
            <div className="grid gap-2">
              {items.map((it, i) => (
                <button
                  key={i}
                  onClick={() => setPicked(i)}
                  className="w-full text-left rounded-xl border border-night/15 hover:border-[#1E40AF] hover:bg-market-50 px-3 py-2.5 text-sm text-night transition"
                >
                  {it.q[lang]}
                </button>
              ))}
              {role !== 'affiliate' && (
                <button onClick={() => chooseRole('affiliate')} className="w-full rounded-xl border-2 border-[#F97316] text-[#F97316] text-sm font-semibold py-2.5 hover:bg-[#F97316]/10 transition">
                  {t.affiliate}
                </button>
              )}
            </div>
            <button onClick={resetRole} className="mt-4 text-xs text-night/50 hover:text-night underline">
              {t.change}
            </button>
          </div>
        )}

        {role !== null && current !== null && (
          <div>
            <p className="text-sm font-semibold text-night mb-2">{current.q[lang]}</p>
            <p className="text-sm text-night/80 leading-relaxed">{current.a[lang]}</p>
            {current.href && current.link && (
              <Link
                href={current.href}
                onClick={() => setOpen(false)}
                className="inline-block mt-3 rounded-xl bg-[#1E40AF] text-white text-sm font-semibold px-4 py-2 hover:opacity-90 transition"
              >
                {current.link[lang]} →
              </Link>
            )}
            <div className="mt-4 flex items-center gap-4">
              <button onClick={() => setPicked(null)} className="text-xs text-[#1E40AF] font-semibold hover:underline">
                {t.back}
              </button>
              <button onClick={resetRole} className="text-xs text-night/50 hover:text-night underline">
                {t.change}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}