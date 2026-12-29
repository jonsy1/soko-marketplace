'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from '@/components/LanguageProvider';

function formatTZS(n: number) {
  return 'TZS ' + Math.round(n).toLocaleString('en-US');
}

const TEXT = {
  en: {
    title: 'Stock Ledger',
    intro: 'Record every restock so Soko can track your profit automatically.',
    lowTitle: '⚠️ Low or out of stock',
    addTitle: 'Add stock (restock)',
    product: 'Product',
    select: 'Select a product',
    current: 'current stock',
    qty: 'Quantity purchased',
    cost: 'Cost per unit (TZS)',
    note: 'Note (optional)',
    notePlaceholder: 'e.g. supplier name',
    saving: 'Saving…',
    add: '+ Add stock entry',
    choose: 'Please choose a product.',
    failed: 'Could not add stock.',
    added: 'Stock added.',
    currentTitle: 'Current stock',
    loading: 'Loading…',
    costShort: 'Cost',
    sell: 'Sell',
    stock: 'Stock',
    noProducts: 'No products yet.',
    history: 'Purchase history',
    units: (n: number) => `+${n} units`,
    noEntries: 'No stock entries yet — add your first restock above.',
  },
  sw: {
    title: 'Daftari la Stock',
    intro: 'Rekodi kila unapoongeza mzigo ili Soko ikuhesabie faida yenyewe.',
    lowTitle: '⚠️ Stock ndogo au imeisha',
    addTitle: 'Ongeza stock (mzigo mpya)',
    product: 'Bidhaa',
    select: 'Chagua bidhaa',
    current: 'stock ya sasa',
    qty: 'Idadi uliyonunua',
    cost: 'Bei ya kununulia kwa kimoja (TZS)',
    note: 'Maelezo (si lazima)',
    notePlaceholder: 'mfano jina la msambazaji',
    saving: 'Inahifadhi…',
    add: '+ Ongeza stock',
    choose: 'Tafadhali chagua bidhaa.',
    failed: 'Imeshindwa kuongeza stock.',
    added: 'Stock imeongezwa.',
    currentTitle: 'Stock ya sasa',
    loading: 'Inapakia…',
    costShort: 'Kununua',
    sell: 'Kuuza',
    stock: 'Stock',
    noProducts: 'Bado hakuna bidhaa.',
    history: 'Historia ya manunuzi',
    units: (n: number) => `+${n}`,
    noEntries: 'Bado hakuna rekodi za stock. Ongeza mzigo wako wa kwanza hapo juu.',
  },
};

export default function StockLedgerPage() {
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [products, setProducts] = useState<any[]>([]);
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  function load() {
    Promise.all([
      fetch('/api/products?mine=true').then((r) => r.json()),
      fetch('/api/business/stock').then((r) => r.json()),
    ]).then(([p, s]) => {
      setProducts(Array.isArray(p) ? p : []);
      setEntries(Array.isArray(s) ? s : []);
      setLoading(false);
    });
  }

  useEffect(load, []);

  async function addStock(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess(false);
    if (!productId) {
      setError(x.choose);
      return;
    }
    setSaving(true);
    const res = await fetch('/api/business/stock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity, costPrice, note }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error || x.failed);
      return;
    }
    setSuccess(true);
    setQuantity('');
    setCostPrice('');
    setNote('');
    load();
  }

  const lowStock = products.filter((p) => p.quantity <= 3);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="font-display text-2xl font-bold mb-1">{x.title}</h1>
      <p className="text-night/50 text-sm mb-6">{x.intro}</p>

      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <div className="bg-clay/10 text-clay text-sm rounded-card px-4 py-3 mb-6">
          <p className="font-semibold mb-1">{x.lowTitle}</p>
          <p>{lowStock.map((p) => `${p.name} (${p.quantity})`).join(', ')}</p>
        </div>
      )}

      {/* Add stock form */}
      <form onSubmit={addStock} className="card p-5 space-y-4 mb-8">
        <h2 className="font-semibold">{x.addTitle}</h2>
        {error && <div className="text-sm bg-clay/10 text-clay px-3 py-2 rounded-card">{error}</div>}
        {success && <div className="text-sm bg-teal-50 text-teal-600 px-3 py-2 rounded-card">{x.added}</div>}
        <div>
          <label className="label">{x.product}</label>
          <select className="input" value={productId} onChange={(e) => setProductId(e.target.value)} required>
            <option value="">{x.select}</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({x.current}: {p.quantity})
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4 items-end">
          <div>
            <label className="label">{x.qty}</label>
            <input
              type="number"
              min={1}
              className="input"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">{x.cost}</label>
            <input
              type="number"
              min={0}
              className="input"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              required
            />
          </div>
        </div>
        <div>
          <label className="label">{x.note}</label>
          <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder={x.notePlaceholder} />
        </div>
        <button className="btn btn-primary w-full" disabled={saving}>
          {saving ? x.saving : x.add}
        </button>
      </form>

      {/* Current stock overview */}
      <h2 className="font-semibold mb-3">{x.currentTitle}</h2>
      {loading ? (
        <p className="text-night/50 text-sm mb-8">{x.loading}</p>
      ) : (
        <div className="card divide-y divide-night/10 mb-8">
          {products.map((p) => (
            <div key={p.id} className="p-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium">{p.name}</span>
              <div className="flex flex-wrap items-center gap-4 text-night/50">
                <span>{x.costShort}: {p.costPrice ? formatTZS(p.costPrice) : '—'}</span>
                <span>{x.sell}: {formatTZS(p.price)}</span>
                <span className={p.quantity <= 3 ? 'text-clay font-semibold' : 'font-semibold'}>
                  {x.stock}: {p.quantity}
                </span>
              </div>
            </div>
          ))}
          {products.length === 0 && <p className="p-4 text-night/50 text-sm">{x.noProducts}</p>}
        </div>
      )}

      {/* Ledger history */}
      <h2 className="font-semibold mb-3">{x.history}</h2>
      <div className="card divide-y divide-night/10">
        {entries.map((e) => (
          <div key={e.id} className="p-3 text-sm flex items-center justify-between gap-3">
            <div>
              <p className="font-medium">{e.product.name}</p>
              <p className="text-night/50 text-xs">
                {new Date(e.createdAt).toLocaleDateString('en-GB')} · {x.units(e.quantity)} @ {formatTZS(e.costPrice)}
                {e.note ? ` · ${e.note}` : ''}
              </p>
            </div>
            <span className="font-semibold">{formatTZS(e.costPrice * e.quantity)}</span>
          </div>
        ))}
        {entries.length === 0 && !loading && <p className="p-4 text-night/50 text-sm">{x.noEntries}</p>}
      </div>
    </div>
  );
}