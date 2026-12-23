'use client';

import { useEffect, useState } from 'react';

interface ShopRow {
  id: string;
  name: string;
  location: string;
  wallet: { balance: number } | null;
}

export default function AdminWalletsPage() {
  const [query, setQuery] = useState('');
  const [shops, setShops] = useState<ShopRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  async function load(q: string) {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/wallets?q=' + encodeURIComponent(q));
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Something went wrong.');
        setShops([]);
      } else {
        setShops(data);
      }
    } catch {
      setError('Could not load shops.');
    }
    setSearched(q.trim().length > 0);
    setLoading(false);
  }

  useEffect(() => {
    load('');
  }, []);

  async function topUp(businessId: string) {
    setError('');
    setMessage('');
    const amount = Number(amounts[businessId]);
    if (!Number.isInteger(amount) || amount < 1000) {
      setError('Enter a whole amount of at least 1,000.');
      return;
    }
    if (!window.confirm('Add TZS ' + amount.toLocaleString() + ' to this shop wallet?')) return;

    setBusyId(businessId);
    try {
      const res = await fetch('/api/admin/wallets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId, amount, note: notes[businessId] || '' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Something went wrong.');
      } else {
        setMessage(data.name + ' balance is now TZS ' + Number(data.balance).toLocaleString());
        setShops((prev) =>
          prev.map((s) => (s.id === businessId ? { ...s, wallet: { balance: data.balance } } : s))
        );
        setAmounts((a) => ({ ...a, [businessId]: '' }));
        setNotes((n) => ({ ...n, [businessId]: '' }));
      }
    } catch {
      setError('Could not add the balance.');
    }
    setBusyId(null);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl font-bold mb-2">Seller wallets</h1>
      <p className="text-night/50 text-sm mb-6">
        Add balance to a shop after the seller has paid you by mobile money. Affiliate commissions are
        taken from this balance when orders are delivered.
      </p>

      <div className="flex gap-2 mb-6">
        <input
          className="input flex-1"
          placeholder="Search shop by name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') load(query);
          }}
        />
        <button type="button" className="btn btn-primary" onClick={() => load(query)}>
          Search
        </button>
      </div>

      {error && <p className="text-clay-500 text-sm mb-4">{error}</p>}
      {message && <p className="text-teal-600 text-sm mb-4">{message}</p>}
      {loading && <p className="text-night/50 text-sm">Loading...</p>}

      {!loading && shops.length === 0 && !error && (
        <p className="text-night/50 text-sm">
          {searched ? 'No shops found.' : 'No wallets yet. Search for a shop to add balance.'}
        </p>
      )}

      <div className="space-y-3">
        {shops.map((s) => (
          <div key={s.id} className="card p-4">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
              <div>
                <p className="font-semibold text-night">{s.name}</p>
                <p className="text-xs text-night/50">{s.location}</p>
              </div>
              <span className="badge bg-market-100 text-market-600">
                Balance: TZS {Number(s.wallet?.balance || 0).toLocaleString()}
              </span>
            </div>
            <div className="flex gap-2 flex-wrap">
              <input
                type="number"
                min={1000}
                className="input w-40"
                placeholder="Amount (TZS)"
                value={amounts[s.id] || ''}
                onChange={(e) => setAmounts((a) => ({ ...a, [s.id]: e.target.value }))}
              />
              <input
                className="input flex-1 min-w-[160px]"
                placeholder="Note (e.g. mobile money transaction ID)"
                maxLength={200}
                value={notes[s.id] || ''}
                onChange={(e) => setNotes((n) => ({ ...n, [s.id]: e.target.value }))}
              />
              <button
                type="button"
                disabled={busyId === s.id}
                className="btn btn-primary"
                onClick={() => topUp(s.id)}
              >
                {busyId === s.id ? 'Adding...' : 'Add balance'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}