'use client';

import Link from 'next/link';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    title: 'Sell as an Affiliate',
    body: 'No shop or stock needed. Share your link and earn commission when a sale is delivered.',
    note: 'Withdrawals are not available yet.',
    button: 'Start as an Affiliate',
  },
  sw: {
    title: 'Uza kama Affiliate',
    body: 'Huhitaji duka wala bidhaa. Shiriki kiungo chako na upate kamisheni mauzo yakiwasilishwa.',
    note: 'Kutoa pesa bado hakujaanza.',
    button: 'Anza kuwa Affiliate',
  },
};

export default function AffiliateBanner() {
  const { lang } = useTranslation();
  const x = TEXT[lang];

  return (
    <section className="max-w-6xl mx-auto px-4 mt-6">
      <div className="rounded-2xl bg-[#1E40AF] text-white p-5 md:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl md:text-2xl">{x.title}</h2>
          <p className="mt-1 text-sm text-white/90">{x.body}</p>
          <p className="mt-1 text-xs text-white/70">{x.note}</p>
        </div>
        <Link
          href="/affiliate"
          className="shrink-0 text-center rounded-full bg-[#F97316] text-white font-semibold text-sm px-6 py-3 hover:brightness-110 transition"
        >
          {x.button}
        </Link>
      </div>
    </section>
  );
}