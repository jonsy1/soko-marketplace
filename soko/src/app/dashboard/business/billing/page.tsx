'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/components/LanguageProvider';

// Soko WhatsApp number in international format, no + and no spaces.
const SOKO_WHATSAPP = '255675588091';

const TEXT = {
  en: {
    title: 'Promote your products',
    intro: 'Pay only when you want more buyers to see a product. No monthly plan, no commitment.',
    promoting: 'Promoting',
    request: 'Request on WhatsApp',
    howTitle: 'How it works',
    how: [
      'Tap Request on WhatsApp and tell us which product you want to promote.',
      'We reply with payment instructions (M-Pesa, Mixx by Yas or Airtel Money).',
      'After payment is confirmed, we set up your promotion.',
    ],
    free: 'Your free tools stay free: dashboard, analytics, low-stock alerts and customer reviews.',
    promos: {
      BOOST: {
        duration: 'for 3 days',
        description: 'Your product is shown near the top of the marketplace. Boosted products take turns, so each one gets its share of top spots.',
      },
      FEATURED: {
        duration: 'for 7 days',
        description: 'Your product can appear on the big banner at the top of the homepage. Banner spots are limited, so featured products take turns.',
      },
    },
    myProduct: (name: string) => `my product "${name}"`,
    oneProduct: 'one of my products',
    message: (promo: string, price: string, duration: string, target: string) =>
      `Hi Soko, I would like to request ${promo} (${price} ${duration}) for ${target}.`,
  },
  sw: {
    title: 'Tangaza bidhaa zako',
    intro: 'Lipa pale tu unapotaka wanunuzi wengi zaidi waone bidhaa. Hakuna ada ya mwezi wala mkataba.',
    promoting: 'Unatangaza',
    request: 'Omba kwa WhatsApp',
    howTitle: 'Inafanyaje kazi',
    how: [
      'Bonyeza Omba kwa WhatsApp na utuambie bidhaa unayotaka kutangaza.',
      'Tunakujibu na maelekezo ya malipo (M-Pesa, Mixx by Yas au Airtel Money).',
      'Malipo yakithibitishwa, tunaweka tangazo lako.',
    ],
    free: 'Zana zako za bure zinabaki bure: dashboard, takwimu, tahadhari za stock ndogo na maoni ya wateja.',
    promos: {
      BOOST: {
        duration: 'kwa siku 3',
        description: 'Bidhaa yako inaonyeshwa karibu na juu ya soko. Bidhaa zenye Boost hupishana, ili kila moja ipate nafasi ya juu.',
      },
      FEATURED: {
        duration: 'kwa siku 7',
        description: 'Bidhaa yako inaweza kuonekana kwenye bango kubwa la ukurasa wa mwanzo. Nafasi za bango ni chache, kwa hiyo bidhaa hupishana.',
      },
    },
    myProduct: (name: string) => `bidhaa yangu "${name}"`,
    oneProduct: 'moja ya bidhaa zangu',
    message: (promo: string, price: string, duration: string, target: string) =>
      `Habari Soko, naomba ${promo} (${price} ${duration}) kwa ${target}.`,
  },
};

const PROMOTIONS = [
  { key: 'BOOST' as const, name: 'Boost', price: 'TZS 2,000' },
  { key: 'FEATURED' as const, name: 'Featured', price: 'TZS 10,000' },
];

function buildWhatsAppLink(message: string) {
  const base = SOKO_WHATSAPP ? 'https://wa.me/' + SOKO_WHATSAPP : 'https://wa.me/';
  return base + '?text=' + encodeURIComponent(message);
}

export default function BillingPage() {
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [productName, setProductName] = useState('');

  // Read the product name from the link (?product=...) when coming from My Products.
  useEffect(() => {
    try {
      const name = new URLSearchParams(window.location.search).get('product');
      if (name) setProductName(name.slice(0, 80));
    } catch {
      // ignore
    }
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="font-display text-2xl font-bold mb-2">{x.title}</h1>
      <p className="text-night/50 text-sm mb-8">{x.intro}</p>

      {productName && (
        <div className="bg-market-50 border border-night/10 rounded-2xl px-4 py-3 mb-6 text-sm text-night">
          {x.promoting}: <span className="font-semibold">{productName}</span>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        {PROMOTIONS.map((promo) => {
          const info = x.promos[promo.key];
          const target = productName ? x.myProduct(productName) : x.oneProduct;
          const message = x.message(promo.name, promo.price, info.duration, target);
          return (
            <div key={promo.key} className="card p-6 flex flex-col">
              <h2 className="font-display text-xl font-bold text-night">{promo.name}</h2>
              <p className="font-display text-2xl font-bold text-market-600 mt-1">{promo.price}</p>
              <p className="text-sm text-night/50 mb-4">{info.duration}</p>
              <p className="text-sm text-night/70 mb-6 flex-1">{info.description}</p>
              <Link href={buildWhatsAppLink(message)} target="_blank" className="btn btn-primary w-full text-center">
                {x.request}
              </Link>
            </div>
          );
        })}
      </div>

      <div className="card p-5 mt-6">
        <h3 className="font-semibold text-night text-sm mb-2">{x.howTitle}</h3>
        <ol className="text-sm text-night/70 space-y-1 list-decimal list-inside">
          {x.how.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

      <p className="text-xs text-night/40 mt-6">{x.free}</p>
    </div>
  );
}