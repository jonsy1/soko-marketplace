'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    title: 'Affiliate payouts',
    help: 'Send the money by mobile money first, then enter the reference and press Paid.',
    open: 'Waiting',
    done: 'Handled',
    none: 'No requests.',
    ref: 'Transaction reference (or reason for rejecting)',
    paid: 'Paid',
    reject: 'Reject',
    confirmPaid: 'Confirm that you have already sent this money?',
    confirmReject: 'Reject this request?',
    error: 'Something went wrong.',
    loading: 'Loading…',
  },
  sw: {
    title: 'Malipo ya Affiliate',
    help: 'Tuma pesa kwa simu kwanza, kisha andika kumbukumbu ya muamala na ubonyeze Imelipwa.',
    open: 'Yanasubiri',
    done: 'Yaliyoshughulikiwa',
    none: 'Hakuna maombi.',
    ref: 'Kumbukumbu ya muamala (au sababu ya kukataa)',
    paid: 'Imelipwa',
    reject: 'Kataa',
    confirmPaid: 'Unathibitisha kuwa umeshatuma pesa hii?',
    confirmReject: 'Ukatae ombi hili?',
    error: 'Kuna tatizo.',
    loading: 'Inapakia…',
  },
};

type Payout = {
  id: string;
  amount: number;
  phone: string;
  status: string;
  note: string | null;
  createdAt: string;
  affiliate: { code: string; user: { name: string | null; email: string | null } };
};

const money = (n: number) => `TZS ${Math.round(n).toLocaleString('en-US')}`;
const date = (d: string) => new Date(d).toLocaleDateString('en-GB');

export default function AdminPayoutsPage() {
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [data, setData] = useState<{ open: Payout[]; done: Payout[] } | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  async function load() {
    try {
      const res = await fetch('/api/admin/payouts', { cache: 'no-store' });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setData(d);
    } catch (err: any) {
      setError(err?.message || x.error);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function act(id: string, action: 'PAID' | 'REJECTED') {
    if (!window.confirm(action === 'PAID' ? x.confirmPaid : x.confirmReject)) return;
    setBusy(id);
    setError('');
    try {
      const res = await fetch('/api/admin/payouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payoutId: id, action, note: notes[id] || '' }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) setError(d.error || x.error);
      else await load();
    } catch {
      setError(x.error);
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl font-bold mb-1">{x.title}</h1>
      <p className="text-sm text-night/60 mb-6">{x.help}</p>
      {error && <div className="mb-4 text-sm bg-red-50 text-red-600 px-3 py-2 rounded-xl">❌ {error}</div>}
      {!data && !error && <p className="text-night/50">{x.loading}</p>}

      {data && (
        <>
          <h2 className="font-semibold mb-2">{x.open}</h2>
          {data.open.length === 0 && <p className="text-sm text-night/50">{x.none}</p>}
          <div className="space-y-3">
            {data.open.map((p) => (
              <div key={p.id} className="card p-4 space-y-2">
                <p className="font-display text-xl font-bold">{money(p.amount)}</p>
                <p className="text-sm font-semibold">{p.phone}</p>
                <p className="text-xs text-night/60">
                  {p.affiliate.user.name} · {p.affiliate.user.email} · {p.affiliate.code} · {date(p.createdAt)}
                </p>
                <input
                  value={notes[p.id] || ''}
                  onChange={(e) => setNotes({ ...notes, [p.id]: e.target.value })}
                  placeholder={x.ref}
                  className="w-full rounded-xl border border-night/15 px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <button onClick={() => act(p.id, 'PAID')} disabled={busy === p.id} className="btn btn-primary flex-1 disabled:opacity-60">
                    {x.paid}
                  </button>
                  <button onClick={() => act(p.id, 'REJECTED')} disabled={busy === p.id} className="btn btn-outline flex-1 disabled:opacity-60">
                    {x.reject}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <h2 className="font-semibold mt-8 mb-2">{x.done}</h2>
          {data.done.length === 0 && <p className="text-sm text-night/50">{x.none}</p>}
          <ul className="space-y-2">
            {data.done.map((p) => (
              <li key={p.id} className="card px-4 py-3 text-sm">
                <p className="font-semibold">
                  {money(p.amount)} · {p.status === 'PAID' ? x.paid : x.reject} · {p.phone}
                </p>
                <p className="text-xs text-night/60">
                  {p.affiliate.code} · {date(p.createdAt)} {p.note ? `· ${p.note}` : ''}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}