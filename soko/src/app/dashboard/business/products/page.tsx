'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { hasRealDiscount } from '@/lib/pricing';
import { useTranslation } from '@/components/LanguageProvider';

function formatTZS(n: number) {
  return 'TZS ' + Math.round(n).toLocaleString('en-US');
}

const HEALTH_STYLE: Record<string, string> = {
  'Performing well': 'bg-teal-50 text-teal-600',
  'Out of stock': 'bg-clay/10 text-clay',
  'Low stock': 'bg-market-100 text-market-600',
  'Missing product image': 'bg-market-100 text-market-600',
  'No recent sales': 'bg-night/5 text-night/50',
};

const TEXT = {
  en: {
    title: 'My Products',
    add: '+ Add product',
    tip: 'The price you set is the price buyers see. To attract customers, add your own discount: press Edit on a product and enter the discount percent.',
    loading: 'Loading…',
    none: "You haven't listed any products yet.",
    price: 'Price',
    discount: 'Discount',
    noDiscount: 'No discount',
    inStock: (n: number) => `${n} in stock`,
    live: 'Live',
    hidden: 'Hidden',
    promote: '⚡ Promote',
    copied: '✓ Copied',
    copyReply: '📋 Copy WhatsApp reply',
    edit: 'Edit',
    hide: 'Hide',
    unhide: 'Unhide',
    remove: 'Delete',
    deletePhoto: 'Delete photo',
    confirmDelete: (name: string) => `Delete "${name}"? This cannot be undone.`,
    confirmPhoto: (name: string) => `Remove the photo for "${name}"?`,
    reply: (name: string, price: string, link: string) => `${name} costs ${price}. Order here: ${link}`,
    health: {
      'Performing well': 'Performing well',
      'Out of stock': 'Out of stock',
      'Low stock': 'Low stock',
      'Missing product image': 'Missing product image',
      'No recent sales': 'No recent sales',
    },
  },
  sw: {
    title: 'Bidhaa Zangu',
    add: '+ Ongeza bidhaa',
    tip: 'Bei uliyoweka ndiyo bei ambayo mnunuzi anaiona. Ukitaka kuvutia wateja, weka punguzo lako mwenyewe: bonyeza Hariri kwenye bidhaa, kisha uandike asilimia ya punguzo.',
    loading: 'Inapakia…',
    none: 'Bado hujaweka bidhaa yoyote.',
    price: 'Bei',
    discount: 'Punguzo',
    noDiscount: 'Hakuna punguzo',
    inStock: (n: number) => `zipo ${n}`,
    live: 'Inaonekana',
    hidden: 'Imefichwa',
    promote: '⚡ Tangaza',
    copied: '✓ Imenakiliwa',
    copyReply: '📋 Nakili jibu la WhatsApp',
    edit: 'Hariri',
    hide: 'Ficha',
    unhide: 'Onyesha',
    remove: 'Futa',
    deletePhoto: 'Futa picha',
    confirmDelete: (name: string) => `Ufute "${name}"? Haiwezi kurudishwa.`,
    confirmPhoto: (name: string) => `Uondoe picha ya "${name}"?`,
    reply: (name: string, price: string, link: string) => `Bei ya ${name} ni ${price}. Agiza hapa: ${link}`,
    health: {
      'Performing well': 'Inafanya vizuri',
      'Out of stock': 'Imeisha',
      'Low stock': 'Stock ndogo',
      'Missing product image': 'Haina picha',
      'No recent sales': 'Haijauzwa karibuni',
    },
  },
};

export default function ManageProductsPage() {
  const { lang } = useTranslation();
  const t = TEXT[lang];
  const healthLabels: Record<string, string> = t.health;
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState('');
  const [deletingImageId, setDeletingImageId] = useState('');
  const [productHealth, setProductHealth] = useState<Record<string, string>>({});

  function load() {
    fetch('/api/products?mine=1')
      .then((r) => r.json())
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
        setLoading(false);
      });
    fetch('/api/business/analytics')
      .then((r) => r.json())
      .then((data) => {
        if (data?.productHealth) {
          const map: Record<string, string> = {};
          data.productHealth.forEach((p: any) => (map[p.id] = p.status));
          setProductHealth(map);
        }
      })
      .catch(() => {});
  }

  useEffect(load, []);

  async function toggleActive(p: any) {
    await fetch(`/api/products/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !p.active }),
    });
    load();
  }

  async function remove(p: any) {
    if (!confirm(t.confirmDelete(p.name))) return;
    await fetch(`/api/products/${p.id}`, { method: 'DELETE' });
    load();
  }

  async function deleteImage(p: any) {
    if (!confirm(t.confirmPhoto(p.name))) return;
    setDeletingImageId(p.id);
    setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, imageUrl: '' } : x)));
    await fetch(`/api/products/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageUrl: '' }),
    });
    setDeletingImageId('');
  }

  async function copyWhatsAppReply(p: any) {
    const link = `${window.location.origin}/products/${p.id}`;
    const message = t.reply(p.name, formatTZS(p.price), link);
    try {
      await navigator.clipboard.writeText(message);
      setCopiedId(p.id);
      setTimeout(() => setCopiedId(''), 1500);
    } catch {
      alert(message);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6 gap-3">
        <h1 className="font-display text-2xl font-bold">{t.title}</h1>
        <Link href="/dashboard/business/products/new" className="btn btn-primary">
          {t.add}
        </Link>
      </div>

      <div className="bg-teal-50 text-teal-600 text-sm rounded-card px-4 py-3 mb-6">{t.tip}</div>

      {loading ? (
        <p className="text-night/50 text-sm">{t.loading}</p>
      ) : products.length === 0 ? (
        <p className="text-night/50 text-sm">{t.none}</p>
      ) : (
        <div className="card divide-y divide-night/10">
          {products.map((p) => (
            <div key={p.id} className="p-4 flex flex-wrap items-center gap-4">
              <div className="relative w-12 h-12 rounded-card bg-market-100 flex items-center justify-center overflow-hidden shrink-0 group">
                {p.imageUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      key={p.imageUrl}
                      src={p.imageUrl}
                      alt={p.name}
                      className="w-full h-full object-cover animate-flip-in-3d"
                    />
                    <button
                      onClick={() => deleteImage(p)}
                      disabled={deletingImageId === p.id}
                      title={t.deletePhoto}
                      className="press-3d absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-clay text-white text-xs font-bold flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 md:opacity-100 transition"
                    >
                      ×
                    </button>
                  </>
                ) : (
                  <span className="text-market-600 font-bold">{p.name[0]?.toUpperCase()}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{p.name}</p>
                <p className="text-sm text-night/50">
                  {t.price}: <span className="text-teal-600 font-semibold">{formatTZS(p.price)}</span> ·{' '}
                  {hasRealDiscount(p.discountPercent) ? (
                    <span className="text-clay-600 font-semibold">{t.discount}: -{p.discountPercent}%</span>
                  ) : (
                    <span>{t.noDiscount}</span>
                  )}{' '}
                  · {t.inStock(p.quantity)}
                </p>
              </div>
              <span className={`badge ${p.active ? 'bg-teal-50 text-teal-600' : 'bg-night/10 text-night/50'}`}>
                {p.active ? t.live : t.hidden}
              </span>
              {productHealth[p.id] && (
                <span className={`badge ${HEALTH_STYLE[productHealth[p.id]] || 'bg-night/5 text-night/50'}`}>
                  {healthLabels[productHealth[p.id]] || productHealth[p.id]}
                </span>
              )}
              <div className="flex gap-2 flex-wrap">
                <Link
                  href={`/dashboard/business/billing?product=${encodeURIComponent(p.name)}`}
                  className="press-3d btn text-xs bg-clay-500 text-white hover:bg-clay-600"
                >
                  {t.promote}
                </Link>
                <button
                  onClick={() => copyWhatsAppReply(p)}
                  className={`press-3d btn text-xs ${
                    copiedId === p.id ? 'bg-teal-50 text-teal-600 border border-teal-500/30' : 'btn-outline'
                  }`}
                >
                  {copiedId === p.id ? t.copied : t.copyReply}
                </button>
                <Link href={`/dashboard/business/products/${p.id}/edit`} className="press-3d btn btn-outline text-xs">
                  {t.edit}
                </Link>
                <button onClick={() => toggleActive(p)} className="press-3d btn btn-outline text-xs">
                  {p.active ? t.hide : t.unhide}
                </button>
                <button onClick={() => remove(p)} className="press-3d btn btn-outline !text-clay !border-clay/30 text-xs">
                  {t.remove}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}