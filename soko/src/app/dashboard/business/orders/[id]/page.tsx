'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import OrderProgress from '@/components/OrderProgress';
import { formatOrderNumber, calculateOrdersProfit } from '@/lib/pricing';
import { useTranslation } from '@/components/LanguageProvider';

function formatTZS(n: number) {
  return 'TZS ' + Math.round(n).toLocaleString('en-US');
}

const PAYMENT_OPTIONS = ['PENDING', 'PAID', 'FAILED', 'REFUNDED', 'CASH_ON_DELIVERY'];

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
    loading: 'Loading…',
    notFound: 'Order not found.',
    back: '← Back to orders',
    reason: 'Cancellation reason',
    customer: 'Customer',
    noPhone: 'no phone on file',
    returning: (n: number, total: string) => `Returning customer — ${n} previous order${n > 1 ? 's' : ''}, ${total} total spent`,
    first: 'First order with your shop',
    products: 'Products',
    subtotal: 'Subtotal',
    total: 'Total',
    profit: 'Profit',
    estProfit: 'Estimated profit',
    missing: (n: number) => `(missing cost data for ${n} item${n > 1 ? 's' : ''})`,
    delivery: 'Delivery',
    note: 'Customer note',
    payment: 'Payment',
    why: 'Why are you cancelling this order?',
    goBack: 'Back',
    confirmCancel: 'Confirm cancellation',
    actions: { confirm: 'Confirm order', reject: 'Reject', process: 'Start processing', ready: 'Mark as ready', deliver: 'Mark as delivered' },
    statuses: { NEW: 'New', CONFIRMED: 'Confirmed', PROCESSING: 'Processing', READY: 'Ready', DELIVERED: 'Delivered', CANCELLED: 'Cancelled' },
    payments: { PENDING: 'Pending', PAID: 'Paid', FAILED: 'Failed', REFUNDED: 'Refunded', CASH_ON_DELIVERY: 'Cash on delivery' },
    options: { PICKUP: 'Pickup', DELIVERY: 'Delivery' },
    reasons: {},
  },
  sw: {
    loading: 'Inapakia…',
    notFound: 'Oda haikupatikana.',
    back: '← Rudi kwenye oda',
    reason: 'Sababu ya kughairi',
    customer: 'Mteja',
    noPhone: 'hakuna namba ya simu',
    returning: (n: number, total: string) => `Mteja anayerudi — oda ${n} za awali, ametumia jumla ya ${total}`,
    first: 'Oda yake ya kwanza kwenye duka lako',
    products: 'Bidhaa',
    subtotal: 'Jumla ndogo',
    total: 'Jumla',
    profit: 'Faida',
    estProfit: 'Faida ya makadirio',
    missing: (n: number) => `(bei ya kununulia inakosekana kwa bidhaa ${n})`,
    delivery: 'Usafirishaji',
    note: 'Maelezo ya mteja',
    payment: 'Malipo',
    why: 'Kwa nini unaghairi oda hii?',
    goBack: 'Rudi',
    confirmCancel: 'Thibitisha kughairi',
    actions: { confirm: 'Thibitisha oda', reject: 'Kataa', process: 'Anza kuandaa', ready: 'Weka kuwa tayari', deliver: 'Weka kuwa imewasilishwa' },
    statuses: { NEW: 'Mpya', CONFIRMED: 'Imethibitishwa', PROCESSING: 'Inaandaliwa', READY: 'Tayari', DELIVERED: 'Imewasilishwa', CANCELLED: 'Imeghairiwa' },
    payments: { PENDING: 'Yanasubiri', PAID: 'Imelipwa', FAILED: 'Imeshindikana', REFUNDED: 'Imerudishwa', CASH_ON_DELIVERY: 'Lipa ukipokea' },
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

export default function BusinessOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const actionLabels: Record<string, string> = x.actions;
  const statusLabels: Record<string, string> = x.statuses;
  const paymentLabels: Record<string, string> = x.payments;
  const optionLabels: Record<string, string> = x.options;
  const reasonLabels: Record<string, string> = x.reasons;
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);

  function load() {
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setOrder(data);
        setLoading(false);
      });
  }

  useEffect(load, [id]);

  async function updateStatus(status: string, cancellationReason?: string) {
    await fetch(`/api/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, cancellationReason }),
    });
    load();
  }

  async function updatePaymentStatus(paymentStatus: string) {
    await fetch(`/api/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentStatus }),
    });
    load();
  }

  function confirmCancel() {
    updateStatus('CANCELLED', cancelReason);
    setShowCancelForm(false);
  }

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-10 text-night/50 text-sm">{x.loading}</div>;
  if (!order || order.error)
    return <div className="max-w-3xl mx-auto px-4 py-10 text-night/50 text-sm">{x.notFound}</div>;

  const profitInfo = calculateOrdersProfit(order.items);
  const subtotal = order.items.reduce((sum: number, i: any) => sum + i.price * i.quantity, 0);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <button onClick={() => router.back()} className="text-sm text-night/50 mb-4 hover:underline">
        {x.back}
      </button>

      <div className="card p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="font-mono text-sm text-market-600">{formatOrderNumber(order.orderNumber)}</p>
            <p className="text-xs text-night/40">{new Date(order.createdAt).toLocaleString('en-GB')}</p>
          </div>
          <span className="badge bg-market-100 text-market-600">{statusLabels[order.status] || order.status}</span>
        </div>

        <OrderProgress status={order.status} />

        {/* Status-based next actions */}
        {NEXT_ACTIONS[order.status]?.length > 0 && (
          <div className="flex gap-2 mt-4 flex-wrap">
            {NEXT_ACTIONS[order.status].map((action) => (
              <button
                key={action.status}
                onClick={() =>
                  action.status === 'CANCELLED' ? setShowCancelForm(true) : updateStatus(action.status)
                }
                className={`btn text-xs ${action.status === 'CANCELLED' ? 'btn-outline' : 'btn-secondary'}`}
              >
                {actionLabels[action.key]}
              </button>
            ))}
          </div>
        )}

        {order.status === 'CANCELLED' && order.cancellationReason && (
          <p className="text-sm text-clay mt-3">
            {x.reason}: {reasonLabels[order.cancellationReason] || order.cancellationReason}
          </p>
        )}

        <hr className="my-5 border-night/10" />

        {/* Customer */}
        <h2 className="font-semibold mb-2">{x.customer}</h2>
        <p className="text-sm">{order.customer.name}</p>
        <p className="text-sm text-night/50 mb-1">📞 {order.customer.phone || x.noPhone}</p>
        {order.customerHistory && (
          <p className="text-xs text-night/40">
            {order.customerHistory.previousOrders > 0
              ? x.returning(order.customerHistory.previousOrders, formatTZS(order.customerHistory.totalSpent))
              : x.first}
          </p>
        )}

        <hr className="my-5 border-night/10" />

        {/* Products */}
        <h2 className="font-semibold mb-2">{x.products}</h2>
        <div className="space-y-2">
          {order.items.map((item: any) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span>
                {item.quantity}× {item.product.name}
              </span>
              <span>{formatTZS(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <hr className="my-5 border-night/10" />

        {/* Totals */}
        <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-night/50">{x.subtotal}</span>
            <span>{formatTZS(subtotal)}</span>
          </div>
          <div className="flex justify-between font-bold text-base mt-1">
            <span>{x.total}</span>
            <span>{formatTZS(order.totalPrice)}</span>
          </div>
          <div className="flex justify-between text-night/50 gap-3">
            <span>{profitInfo.hasFullCostData ? x.profit : x.estProfit}</span>
            <span className="text-right">
              {formatTZS(profitInfo.profit)}
              {!profitInfo.hasFullCostData && (
                <span className="text-xs text-clay ml-1">{x.missing(profitInfo.itemsMissingCost)}</span>
              )}
            </span>
          </div>
        </div>

        <hr className="my-5 border-night/10" />

        {/* Delivery + note */}
        <p className="text-sm">
          <span className="text-night/50">{x.delivery}: </span>
          {optionLabels[order.deliveryOption] || order.deliveryOption.replaceAll('_', ' ').toLowerCase()}
        </p>
        {order.note && (
          <p className="text-sm mt-1">
            <span className="text-night/50">{x.note}: </span>"{order.note}"
          </p>
        )}

        <hr className="my-5 border-night/10" />

        {/* Payment status */}
        <h2 className="font-semibold mb-2">{x.payment}</h2>
        <select
          value={order.paymentStatus}
          onChange={(e) => updatePaymentStatus(e.target.value)}
          className="input w-full max-w-xs"
        >
          {PAYMENT_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {paymentLabels[p]}
            </option>
          ))}
        </select>
      </div>

      {showCancelForm && (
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
              <button className="btn btn-outline text-xs" onClick={() => setShowCancelForm(false)}>
                {x.goBack}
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