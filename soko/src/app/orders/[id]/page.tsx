'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import OrderProgress from '@/components/OrderProgress';
import { useTranslation } from '@/components/LanguageProvider';

function formatTZS(n: number) {
  return 'TZS ' + Math.round(n).toLocaleString('en-US');
}

const TEXT = {
  en: {
    pleaseLogin: 'Please Login',
    login: 'Login',
    loading: 'Loading…',
    loadError: 'Could not load this order.',
    notFound: 'Order not found.',
    back: '← Back to my orders',
    order: 'Order',
    soldBy: 'Sold by',
    product: 'Product',
    total: 'Total',
    note: 'Note',
    cancelOrder: 'Cancel order',
    cancelling: 'Cancelling…',
    whyCancel: 'Why do you want to cancel?',
    confirmCancel: 'Confirm cancellation',
    keepOrder: 'Keep order',
    otherPlaceholder: 'Write your reason…',
    cancelFailed: 'Could not cancel the order. Please try again.',
    other: 'Other',
  },
  sw: {
    pleaseLogin: 'Tafadhali Ingia',
    login: 'Ingia',
    loading: 'Inapakia…',
    loadError: 'Imeshindwa kupakia oda hii.',
    notFound: 'Oda haijapatikana.',
    back: '← Rudi kwenye oda zangu',
    order: 'Oda',
    soldBy: 'Muuzaji',
    product: 'Bidhaa',
    total: 'Jumla',
    note: 'Maelezo',
    cancelOrder: 'Ghairi oda',
    cancelling: 'Inaghairi…',
    whyCancel: 'Kwa nini unataka kughairi?',
    confirmCancel: 'Thibitisha kughairi',
    keepOrder: 'Acha oda',
    otherPlaceholder: 'Andika sababu yako…',
    cancelFailed: 'Imeshindwa kughairi oda. Tafadhali jaribu tena.',
    other: 'Nyingine',
  },
};

// Each reason has a label per language, and an English value sent to the seller.
const REASONS = [
  { value: 'Changed my mind', en: 'Changed my mind', sw: 'Nimebadili mawazo' },
  { value: 'Found a better price elsewhere', en: 'Found a better price elsewhere', sw: 'Nimepata bei nzuri mahali pengine' },
  { value: 'Ordered by mistake', en: 'Ordered by mistake', sw: 'Nimeweka oda kimakosa' },
  { value: 'Delivery would take too long', en: 'Delivery would take too long', sw: 'Kuletewa kutachukua muda mrefu' },
];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: session } = useSession();
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [reason, setReason] = useState('');
  const [otherText, setOtherText] = useState('');
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    if (!session?.user) return;
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setOrder(data);
        }
        setLoading(false);
      })
      .catch(() => {
        setError(x.loadError);
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, session]);

  const finalReason = reason === '__other' ? otherText.trim() : reason;

  async function handleCancel() {
    if (!finalReason) return;
    setCancelling(true);
    setCancelError('');
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CANCELLED', cancellationReason: finalReason }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setOrder((prev: any) => ({ ...prev, ...data }));
        setShowCancel(false);
      } else {
        setCancelError(data.error || x.cancelFailed);
      }
    } catch {
      setCancelError(x.cancelFailed);
    } finally {
      setCancelling(false);
    }
  }

  if (!session?.user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-night">{x.pleaseLogin}</h1>
        <Link href="/login" className="inline-block mt-6 px-6 py-3 bg-night text-white rounded-xl hover:bg-market-500 transition">
          {x.login}
        </Link>
      </div>
    );
  }

  if (loading) {
    return <div className="max-w-2xl mx-auto px-4 py-16 text-night/50">{x.loading}</div>;
  }

  if (error || !order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-xl font-bold text-night">{error || x.notFound}</h1>
        <Link href="/orders" className="inline-block mt-6 text-market-500 font-semibold">
          {x.back}
        </Link>
      </div>
    );
  }

  const isCustomer = (session.user as any).id === order.customer?.id;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
      <Link href="/orders" className="text-sm text-market-500 font-semibold">{x.back}</Link>

      <div className="bg-white rounded-2xl border border-night/5 p-5 mt-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <p className="font-semibold text-night">{x.order} #{order.id.slice(0, 8)}</p>
            <p className="text-xs text-night/40">{new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              order.status === 'CANCELLED' ? 'bg-clay-50 text-clay-600' : 'bg-teal-50 text-teal-600'
            }`}
          >
            {order.status}
          </span>
        </div>

        <OrderProgress status={order.status} />

        {/* Seller info */}
        <div className="mt-5 pt-4 border-t border-night/5">
          <p className="text-xs text-night/40 uppercase font-semibold mb-1">{x.soldBy}</p>
          <Link href={`/business/${order.business.slug}`} className="text-market-500 font-semibold text-sm hover:underline">
            {order.business.name}
          </Link>
          <p className="text-xs text-night/50 mt-0.5">{order.business.location}</p>
        </div>

        {/* Items */}
        <div className="mt-5 pt-4 border-t border-night/5 space-y-3">
          {order.items?.map((item: any) => (
            <div key={item.id} className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-market-50 flex items-center justify-center shrink-0">
                {item.product?.imageUrl ? (
                  <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xl">📦</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-night truncate">{item.product?.name || x.product}</p>
                <p className="text-xs text-night/40">
                  {item.quantity} × {formatTZS(item.price)}
                </p>
              </div>
              <p className="text-sm font-semibold text-night shrink-0">{formatTZS(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-night/5 flex items-center justify-between">
          <p className="text-night/60 text-sm">{x.total}</p>
          <p className="font-bold text-night text-lg">{formatTZS(order.totalPrice)}</p>
        </div>

        {order.note && (
          <div className="mt-4 pt-4 border-t border-night/5">
            <p className="text-xs text-night/40 uppercase font-semibold mb-1">{x.note}</p>
            <p className="text-sm text-night/70">{order.note}</p>
          </div>
        )}

        {isCustomer && order.status === 'NEW' && !showCancel && (
          <button
            onClick={() => setShowCancel(true)}
            className="mt-5 w-full border border-clay-500/30 text-clay-600 hover:bg-clay-50 text-sm font-semibold rounded-xl py-3 transition"
          >
            {x.cancelOrder}
          </button>
        )}

        {isCustomer && order.status === 'NEW' && showCancel && (
          <div className="mt-5 pt-4 border-t border-night/5">
            <p className="text-sm font-semibold text-night mb-3">{x.whyCancel}</p>
            <div className="space-y-2">
              {REASONS.map((r) => (
                <label key={r.value} className="flex items-center gap-2 text-sm text-night/80 cursor-pointer">
                  <input
                    type="radio"
                    name="cancel-reason"
                    checked={reason === r.value}
                    onChange={() => setReason(r.value)}
                  />
                  {r[lang]}
                </label>
              ))}
              <label className="flex items-center gap-2 text-sm text-night/80 cursor-pointer">
                <input
                  type="radio"
                  name="cancel-reason"
                  checked={reason === '__other'}
                  onChange={() => setReason('__other')}
                />
                {x.other}
              </label>
              {reason === '__other' && (
                <input
                  type="text"
                  value={otherText}
                  onChange={(e) => setOtherText(e.target.value)}
                  placeholder={x.otherPlaceholder}
                  className="w-full rounded-xl px-4 py-2.5 border border-night/15 text-sm outline-none focus:border-market-500"
                />
              )}
            </div>

            {cancelError && (
              <div className="mt-3 p-3 bg-red-50 text-red-600 rounded-xl text-sm">❌ {cancelError}</div>
            )}

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  setShowCancel(false);
                  setCancelError('');
                }}
                disabled={cancelling}
                className="border border-night/15 text-night/70 hover:bg-night/5 text-sm font-semibold rounded-xl py-3 transition"
              >
                {x.keepOrder}
              </button>
              <button
                onClick={handleCancel}
                disabled={cancelling || !finalReason}
                className="bg-clay-500 text-white text-sm font-semibold rounded-xl py-3 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {cancelling ? x.cancelling : x.confirmCancel}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}