'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    title: 'Wallet',
    intro:
      'Your wallet pays affiliate commissions when orders for products with a commission are delivered. Top up by paying Soko with mobile money, and we add the balance.',
    balance: 'Balance',
    topUp: 'To top up, contact us on WhatsApp.',
    whatsapp: 'WhatsApp',
    history: 'History',
    none: 'No transactions yet.',
    loading: 'Loading…',
    error: 'Could not load your wallet.',
    types: {
      TOPUP: 'Top up',
      COMMISSION_CHARGE: 'Commission charge',
      ADJUSTMENT: 'Adjustment',
    } as Record<string, string>,
    back: '← My Store',
  },
  sw: {
    title: 'Salio',
    intro:
      'Salio lako hulipa kamisheni za affiliate oda za bidhaa zenye kamisheni zinapowasilishwa. Ongeza salio kwa kulipa Soko kwa pesa za simu, nasi tunakuwekea.',
    balance: 'Salio',
    topUp: 'Kuongeza salio, wasiliana nasi kwa WhatsApp.',
    whatsapp: 'WhatsApp',
    history: 'Historia',
    none: 'Bado hakuna miamala.',
    loading: 'Inapakia…',
    error: 'Imeshindwa kupakia salio lako.',
    types: {
      TOPUP: 'Kuongeza salio',
      COMMISSION_CHARGE: 'Makato ya kamisheni',
      ADJUSTMENT: 'Marekebisho',
    } as Record<string, string>,
    back: '← Duka Langu',
  },
};

type Tx = { id: string; type: string; amount: number; note: string | null; createdAt: string };

export default function SellerWalletPage() {
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [data, setData] = useState<{ shopName: string; balance: number; transactions: Tx[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/business/wallet')
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (ok) setData(d);
        else setError(d.error || x.error);
      })
      .catch(() => setError(x.error))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <div className="max-w-2xl mx-auto px-4 py-10 text-night/50">{x.loading}</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link href="/dashboard/business" className="text-sm text-market-500 font-semibold">
        {x.back}
      </Link>
      <h1 className="font-display text-2xl font-bold mt-2 mb-1">{x.title}</h1>
      <p className="text-night/60 text-sm mb-6">{x.intro}</p>

      {error && <div className="text-sm bg-red-50 text-red-600 px-3 py-2 rounded-xl mb-4">❌ {error}</div>}

      {data && (
        <>
          <div className="card p-5 mb-4">
            <p className="text-xs text-night/50 uppercase font-semibold">{x.balance}</p>
            <p className="font-display text-3xl font-bold text-night mt-1">
              TZS {Math.round(data.balance).toLocaleString('en-US')}
            </p>
            <p className="text-xs text-night/50 mt-3">
              {x.topUp}{' '}
              <a
                href="https://wa.me/255675588091"
                target="_blank"
                rel="noopener noreferrer"
                className="text-market-500 font-semibold"
              >
                {x.whatsapp}
              </a>
            </p>
          </div>

          <h2 className="font-semibold text-night mb-2">{x.history}</h2>
          {data.transactions.length === 0 ? (
            <p className="text-sm text-night/50">{x.none}</p>
          ) : (
            <div className="space-y-2">
              {data.transactions.map((t) => (
                <div key={t.id} className="card p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-night">{x.types[t.type] || t.type}</p>
                    <p className="text-xs text-night/50 truncate">
                      {new Date(t.createdAt).toLocaleString()}
                      {t.note ? ' · ' + t.note : ''}
                    </p>
                  </div>
                  <p
                    className={
                      t.amount >= 0
                        ? 'text-sm font-semibold text-teal-600 shrink-0'
                        : 'text-sm font-semibold text-clay-600 shrink-0'
                    }
                  >
                    {t.amount >= 0 ? '+' : '-'}TZS {Math.abs(Math.round(t.amount)).toLocaleString('en-US')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}