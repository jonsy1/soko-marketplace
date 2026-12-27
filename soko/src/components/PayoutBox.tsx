'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    title: 'Request payout',
    ready: 'You can request',
    min: 'Minimum is TZS 10,000. We pay by mobile money.',
    phone: 'Mobile money number (e.g. 0712345678)',
    button: 'Request payout',
    sending: 'Sending…',
    open: 'You have a request waiting to be paid.',
    sent: 'Request sent.',
    history: 'Your requests',
    errors: {
      PHONE: 'Enter a valid Tanzanian mobile number.',
      OPEN: 'You already have a request waiting.',
      MIN: 'You have not reached the minimum yet.',
      OTHER: 'Something went wrong. Please try again.',
    },
    statuses: { REQUESTED: 'Waiting', PAID: 'Paid', REJECTED: 'Rejected' },
  },
  sw: {
    title: 'Omba malipo',
    ready: 'Unaweza kuomba',
    min: 'Kiwango cha chini ni TZS 10,000. Tunalipa kwa pesa za simu.',
    phone: 'Namba ya pesa za simu (mfano 0712345678)',
    button: 'Omba malipo',
    sending: 'Inatuma…',
    open: 'Una ombi linalosubiri kulipwa.',
    sent: 'Ombi limetumwa.',
    history: 'Maombi yako',
    errors: {
      PHONE: 'Andika namba sahihi ya simu ya Tanzania.',
      OPEN: 'Tayari una ombi linalosubiri.',
      MIN: 'Bado hujafikia kiwango cha chini.',
      OTHER: 'Kuna tatizo. Tafadhali jaribu tena.',
    },
    statuses: { REQUESTED: 'Linasubiri', PAID: 'Limelipwa', REJECTED: 'Limekataliwa' },
  },
};

type Info = {
  min: number;
  requestable: number;
  phone: string;
  hasOpen: boolean;
  history: { id: string; amount: number; status: string; note: string | null; createdAt: string }[];
};

const money = (n: number) => `TZS ${Math.round(n).toLocaleString('en-US')}`;

export default function PayoutBox() {
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const errors: Record<string, string> = x.errors;
  const statuses: Record<string, string> = x.statuses;
  const [info, setInfo] = useState<Info | null>(null);
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  async function load() {
    try {
      const res = await fetch('/api/affiliate/payout', { cache: 'no-store' });
      if (!res.ok) return;
      const d: Info = await res.json();
      setInfo(d);
      setPhone((current) => current || d.phone);
    } catch {}
  }

  useEffect(() => {
    load();
  }, []);

  async function request() {
    setBusy(true);
    setError('');
    setSent(false);
    try {
      const res = await fetch('/api/affiliate/payout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        setSent(true);
        await load();
      } else {
        setError(d.error || 'OTHER');
      }
    } catch {
      setError('OTHER');
    } finally {
      setBusy(false);
    }
  }

  if (!info) return null;
  const canRequest = !info.hasOpen && info.requestable >= info.min;

  return (
    <div className="mt-5">
      <h2 className="font-semibold text-night mb-2">{x.title}</h2>
      <div className="card p-4 space-y-3">
        <p className="text-sm text-night/70">
          {x.ready}: <span className="font-bold text-night">{money(info.requestable)}</span>
        </p>
        <p className="text-xs text-night/50">{x.min}</p>
        {info.hasOpen && <p className="text-sm text-[#F97316] font-semibold">{x.open}</p>}
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={x.phone}
          className="w-full rounded-xl border border-night/15 px-3 py-2 text-sm"
        />
        <button onClick={request} disabled={!canRequest || busy} className="btn btn-primary w-full disabled:opacity-50">
          {busy ? x.sending : x.button}
        </button>
        {sent && <p className="text-sm text-teal-600">{x.sent}</p>}
        {error && <p className="text-sm text-red-600">{errors[error] || errors.OTHER}</p>}
      </div>

      {info.history.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-night mb-2">{x.history}</h3>
          <ul className="card divide-y divide-night/10">
            {info.history.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold text-night">{money(p.amount)}</p>
                  <p className="text-xs text-night/50">
                    {new Date(p.createdAt).toLocaleDateString('en-GB')}
                    {p.note ? ` · ${p.note}` : ''}
                  </p>
                </div>
                <span className="text-xs font-semibold text-night/70">{statuses[p.status] || p.status}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}