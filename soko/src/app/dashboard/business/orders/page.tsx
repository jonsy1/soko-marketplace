'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatOrderNumber } from '@/lib/pricing';
import { useTranslation } from '@/components/LanguageProvider';

function formatTZS(n: number) {
  return 'TZS ' + Math.round(n).toLocaleString('en-US');
}

const STATUS_TABS = ['ALL', 'NEW', 'CONFIRMED', 'PROCESSING', 'READY', 'DELIVERED', 'CANCELLED'];

const STATUS_STYLE: Record<string, string> = {
  NEW: 'bg-market-100 text-market-600',
  CONFIRMED: 'bg-teal-50 text-teal-600',
  PROCESSING: 'bg-teal-50 text-teal-600',
  READY: 'bg-teal-50 text-teal-600',
  DELIVERED: 'bg-teal-500/10 text-teal-600',
  CANCELLED: 'bg-clay/10 text-clay',
};

const PAYMENT_STYLE: Record<string, string> = {
  PENDING: 'bg-market-100 text-market-600',
  PAID: 'bg-teal-500/10 text-teal-600',
  FAILED: 'bg-clay/10 text-clay',
  REFUNDED: 'bg-clay/10 text-clay',
  CASH_ON_DELIVERY: 'bg-night/5 text-night/60',
};

// The single correct next action(s) for a seller, given the order's current status.
const NEXT_ACTIONS: Record<string, { key: string; status: string }[]> = {
  NEW: [
    { key: 'confirm', status: 'CONFIRMED' },
    { key: 'reject', status: 'CANCELLED' },
  ],
  CONFIRMED: [{ key: 'process', status: 'PROCESSING' }],
  PROCESSING: [{ key: 'ready', status: 'READY' }],
  READY: [{ key: 'deliver', status: 'DELIVERED' }],
  DELIVERED: [],
  CANCELLED: [],
};

// Saved in the database in English; only the label on screen is translated.
const CANCEL_REASONS = [
  'Product out of stock',
  'Customer unreachable',
  'Pricing error',
  'Delivery problem',
  'Other',
];

const TEXT = {
  en: {
    title: 'Orders',
    search: 'Search by customer, product, or order number...',
    loading: 'Loading…',
    none: 'No orders here.',
    noPhone: 'no phone on file',
    note: 'Note',
    delivery: 'Delivery',
    reason: 'Cancellation reason',
    updateFailed: 'Could not update the order. Please try again.',
    why: 'Why are you cancelling this order?',
    back: 'Back',
    confirmCancel: 'Confirm cancellation',
    actions: { confirm: 'Confirm order', reject: 'Reject', process: 'Start processing', ready: 'Mark as ready', deliver: 'Mark as delivered' },
    statuses: { ALL: 'All', NEW: 'New', CONFIRMED: 'Confirmed', PROCESSING: 'Processing', READY: 'Ready', DELIVERED: 'Delivered', CANCELLED: 'Cancelled' },
    payments: { PENDING: 'Payment pending', PAID: 'Paid', FAILED: 'Failed', REFUNDED: 'Refunded', CASH_ON_DELIVERY: 'Cash on delivery' },
    options: { PICKUP: 'Pickup', DELIVERY: 'Delivery' },
    reasons: {},
  },
  sw: {
    title: 'Oda',
    search: 'Tafuta kwa mteja, bidhaa au namba ya oda...',
    loading: 'Inapakia…',
    none: 'Hakuna oda hapa.',
    noPhone: 'hakuna namba ya simu',
    note: 'Maelezo',
    delivery: 'Usafirishaji',
    reason: 'Sababu ya kughairi',
    updateFailed: 'Imeshindwa kubadilisha oda. Tafadhali jaribu tena.',
    why: 'Kwa nini unaghairi oda hii?',
    back: 'Rudi',
    confirmCancel: 'Thibitisha kughairi',
    actions: { confirm: 'Thibitisha oda', reject: 'Kataa', process: 'Anza kuandaa', ready: 'Weka kuwa tayari', deliver: 'Weka kuwa imewasilishwa' },
    statuses: { ALL: 'Zote', NEW: 'Mpya', CONFIRMED: 'Imethibitishwa', PROCESSING: 'Inaandaliwa', READY: 'Tayari', DELIVERED: 'Imewasilishwa', CANCELLED: 'Imeghairiwa' },
    payments: { PENDING: 'Malipo yanasubiri', PAID: 'Imelipwa', FAILED: 'Imeshindikana', REFUNDED: 'Imerudishwa', CASH_ON_DELIVERY: 'Lipa ukipokea' },
    options: { PICKUP: 'Kuchukua mwenyewe', DELIVERY: 'Kuletewa' },
    reasons: {
      'Product out of stock': 'Bidhaa imeisha',
      'Customer unreachable': 'Mteja hapatikani',
      'Pricing error': 'Kosa la bei',
      'Delivery problem': 'Tatizo la usafirishaji',
      Other: 'Nyingine',
    },
  },
};

export default function BusinessOrdersPage() {
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const actionLabels: Record<string, string> = x.actions;
  const statusLabels: Record<string, string> = x.statuses;
  const paymentLabels: Record<string, string> = x.payments;
  const optionLabels: Record<string, string> = x.options;
  const reasonLabels: Record<string, string> = x.reasons;
  const [orders, setOrders] = useState<any[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);
  const [actionError, setActionError] = useState('');

  function loadCounts() {
    fetch('/api/orders?counts=1')
      .then((r) => r.json())
      .then(setCounts)
      .catch(() => {});
  }

  function loadOrders() {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter !== 'ALL') params.set('status', filter);
    if (search.trim()) {
      // A search that looks like an order number (#SK-..., digits) searches
      // orderNumber; otherwise it searches customer name and product name.
      const digits = search.replace(/\D/g, '');
      if (search.toUpperCase().includes('SK') || (digits && digits === search.trim())) {
        params.set('orderNumber', search);
      } else {
        params.set('customer', search);
      }
    }
    fetch(`/api/orders?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setOrders(Array.isArray(data) ? data : []);
        setLoading(false);
      });
  }

  useEffect(loadCounts, []);
  useEffect(loadOrders, [filter, search]);

  async function updateStatus(orderId: string, status: string, cancellationReason?: string) {
    setActionError('');
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, cancellationReason }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setActionError(data.error || x.updateFailed);
      }
    } catch {
      setActionError(x.updateFailed);
    }
    loadOrders();
    loadCounts();
  }

  function confirmCancel() {
    if (!cancelTarget) return;
    updateStatus(cancelTarget, 'CANCELLED', cancelReason);
    setCancelTarget(null);
    setCancelReason(CANCEL_REASONS[0]);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-2xl font-bold mb-6">{x.title}</h1>

      <input
        type="text"
        placeholder={x.search}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="input w-full mb-4"
      />

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {STATUS_TABS.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`btn text-xs px-3 py-1.5 whitespace-nowrap ${
              filter === s ? 'btn-secondary' : 'btn-outline'
            }`}
          >
            {statusLabels[s]} {counts[s] !== undefined ? `(${counts[s]})` : ''}
          </button>
        ))}
      </div>

      {actionError && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm">❌ {actionError}</div>
      )}

      {loading ? (
        <p className="text-night/50 text-sm">{x.loading}</p>
      ) : orders.length === 0 ? (
        <p className="text-night/50 text-sm">{x.none}</p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link
                    href={`/dashboard/business/orders/${o.id}`}
                    className="font-mono text-xs text-market-600 hover:underline"
                  >
                    {formatOrderNumber(o.orderNumber)}
                  </Link>
                  <p className="font-semibold">{o.customer?.name}</p>
                  <p className="text-sm text-night/50">
                    📞 {o.customer?.phone || x.noPhone} · {new Date(o.createdAt).toLocaleString('en-GB')}
                  </p>
                  <p className="text-sm mt-2">
                    {o.items.map((i: any) => `${i.quantity}× ${i.product.name}`).join(', ')}
                  </p>
                  {o.note && <p className="text-sm text-night/50 mt-1">{x.note}: {o.note}</p>}
                  <p className="text-xs text-night/40 mt-1">
                    {x.delivery}: {optionLabels[o.deliveryOption] || o.deliveryOption.replaceAll('_', ' ').toLowerCase()}
                  </p>
                  {o.status === 'CANCELLED' && o.cancellationReason && (
                    <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mt-2">
                      <strong>{x.reason}:</strong> {reasonLabels[o.cancellationReason] || o.cancellationReason}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatTZS(o.totalPrice)}</p>
                  <div className="flex gap-1 justify-end mt-1 flex-wrap">
                    <span className={`badge ${STATUS_STYLE[o.status]}`}>{statusLabels[o.status] || o.status}</span>
                    <span className={`badge ${PAYMENT_STYLE[o.paymentStatus]}`}>
                      {paymentLabels[o.paymentStatus] || o.paymentStatus.replaceAll('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>

              {NEXT_ACTIONS[o.status]?.length > 0 && (
                <div className="flex gap-2 mt-3 flex-wrap">
                  {NEXT_ACTIONS[o.status].map((action) => (
                    <button
                      key={action.status}
                      onClick={() =>
                        action.status === 'CANCELLED' ? setCancelTarget(o.id) : updateStatus(o.id, action.status)
                      }
                      className={`btn text-xs ${action.status === 'CANCELLED' ? 'btn-outline' : 'btn-secondary'}`}
                    >
                      {actionLabels[action.key]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {cancelTarget && (
        <div className="fixed inset-0 bg-night/40 flex items-center justify-center z-50 p-4">
          <div className="card p-6 max-w-sm w-full">
            <h2 className="font-semibold mb-3">{x.why}</h2>
            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="input w-full mb-4"
            >
              {CANCEL_REASONS.map((r) => (
                <option key={r} value={r}>
                  {reasonLabels[r] || r}
                </option>
              ))}
            </select>
            <div className="flex gap-2 justify-end">
              <button className="btn btn-outline text-xs" onClick={() => setCancelTarget(null)}>
                {x.back}
              </button>
              <button className="btn btn-secondary text-xs" onClick={confirmCancel}>
                {x.confirmCancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}