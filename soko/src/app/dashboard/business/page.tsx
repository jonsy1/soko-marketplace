'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useTranslation } from '@/components/LanguageProvider';

function formatTZS(n: number) {
  return 'TZS ' + Math.round(n).toLocaleString('en-US');
}

const TEXT = {
  en: {
    periods: { day: 'Today', week: 'This week', month: 'This month', year: 'This year' },
    title: 'Seller dashboard',
    morning: 'Good morning',
    afternoon: 'Good afternoon',
    evening: 'Good evening',
    there: 'there',
    promoteTitle: 'Get more buyers for your products',
    promoteBody: 'Boost a product near the top of the marketplace from TZS 2,000, or feature it on the homepage banner.',
    totalSales: 'Total sales',
    orders: 'Orders',
    estEarnings: 'Est. earnings',
    netEarnings: 'Net earnings',
    profit: 'Profit this period',
    loss: 'Loss this period',
    lowStock: 'Low stock',
    costNote: "Some sales don't have a purchase cost recorded yet, so net earnings here may be understated. Add cost prices in the Stock Ledger.",
    health: 'Store health',
    itemsLeft: (n: number) => `${n} item${n === 1 ? '' : 's'} left to complete your store.`,
    performance: 'Sales performance',
    last14: 'Last 14 days',
    noSales: 'No sales data yet. Complete your first order to start seeing your sales trend.',
    lowAlert: 'Low stock alert',
    lowCount: (n: number) => `${n} product${n === 1 ? '' : 's'} running low on stock.`,
    qtyLeft: (n: number) => `${n} left`,
    daysLeft: (n: number) => `~${n} day${n === 1 ? '' : 's'} left`,
    noHistory: 'not enough history',
    viewStock: 'View stock',
    recent: 'Recent orders',
    viewAll: 'View all →',
    loading: 'Loading...',
    noOrders: 'No orders yet.',
    customer: 'Customer',
    product: 'Product',
    noItems: 'No items',
    addProduct: 'Add product',
    messages: 'Messages',
    analytics: 'Analytics',
    statuses: { NEW: 'New', CONFIRMED: 'Confirmed', PROCESSING: 'Processing', READY: 'Ready', DELIVERED: 'Delivered', CANCELLED: 'Cancelled' },
  },
  sw: {
    periods: { day: 'Leo', week: 'Wiki hii', month: 'Mwezi huu', year: 'Mwaka huu' },
    title: 'Dashboard ya muuzaji',
    morning: 'Habari za asubuhi',
    afternoon: 'Habari za mchana',
    evening: 'Habari za jioni',
    there: 'rafiki',
    promoteTitle: 'Pata wanunuzi zaidi wa bidhaa zako',
    promoteBody: 'Boost bidhaa ionekane juu sokoni kuanzia TZS 2,000, au iweke kwenye bango la ukurasa wa mwanzo.',
    totalSales: 'Jumla ya mauzo',
    orders: 'Oda',
    estEarnings: 'Faida ya makadirio',
    netEarnings: 'Faida halisi',
    profit: 'Faida ya kipindi hiki',
    loss: 'Hasara ya kipindi hiki',
    lowStock: 'Stock ndogo',
    costNote: 'Baadhi ya mauzo hayana bei ya kununulia, kwa hiyo faida hapa inaweza isiwe kamili. Weka bei za kununulia kwenye Stock.',
    health: 'Ukamilifu wa duka',
    itemsLeft: (n: number) => `Vitu ${n} vimebaki kukamilisha duka lako.`,
    performance: 'Mwenendo wa mauzo',
    last14: 'Siku 14 zilizopita',
    noSales: 'Bado hakuna data ya mauzo. Kamilisha oda yako ya kwanza ili uanze kuona mwenendo.',
    lowAlert: 'Tahadhari ya stock ndogo',
    lowCount: (n: number) => `Bidhaa ${n} zinakaribia kuisha.`,
    qtyLeft: (n: number) => `zimebaki ${n}`,
    daysLeft: (n: number) => `takriban siku ${n} zimebaki`,
    noHistory: 'historia haitoshi',
    viewStock: 'Angalia stock',
    recent: 'Oda za karibuni',
    viewAll: 'Angalia zote →',
    loading: 'Inapakia...',
    noOrders: 'Bado hakuna oda.',
    customer: 'Mteja',
    product: 'Bidhaa',
    noItems: 'Hakuna bidhaa',
    addProduct: 'Ongeza bidhaa',
    messages: 'Ujumbe',
    analytics: 'Takwimu',
    statuses: { NEW: 'Mpya', CONFIRMED: 'Imethibitishwa', PROCESSING: 'Inaandaliwa', READY: 'Tayari', DELIVERED: 'Imewasilishwa', CANCELLED: 'Imeghairiwa' },
  },
};

export default function BusinessDashboard() {
  const { data: session } = useSession();
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const statusLabels: Record<string, string> = x.statuses;
  const locale = lang === 'sw' ? 'sw-TZ' : 'en-GB';
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');
  const [closing, setClosing] = useState<any>(null);
  const [closingLoading, setClosingLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    if (!session?.user) return;
    Promise.all([
      fetch('/api/orders').then((r) => r.json()),
      fetch('/api/products?mine=1').then((r) => r.json()),
      fetch('/api/business/analytics').then((r) => r.json()),
    ])
      .then(([o, p, a]) => {
        setOrders(Array.isArray(o) ? o : []);
        setProducts(Array.isArray(p) ? p : []);
        setAnalytics(a?.error ? null : a);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [session]);

  useEffect(() => {
    setClosingLoading(true);
    fetch(`/api/business/closing?period=${period}`)
      .then((r) => r.json())
      .then((d) => {
        setClosing(d);
        setClosingLoading(false);
      })
      .catch(() => setClosingLoading(false));
  }, [period]);

  const now = new Date();
  const isWithinPeriod = (dateStr: string) => {
    const d = new Date(dateStr);
    const diffDays = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
    if (period === 'day') return d.toDateString() === now.toDateString();
    if (period === 'week') return diffDays <= 7;
    if (period === 'month') return diffDays <= 30;
    return diffDays <= 365;
  };

  const periodOrders = orders.filter((o) => o.status !== 'CANCELLED' && isWithinPeriod(o.createdAt));
  const lowStockList = analytics?.lowStock || [];
  const healthLeft = analytics?.storeHealth?.checks?.filter((c: any) => !c.done).length || 0;

  const greeting = () => {
    const h = now.getHours();
    if (h < 12) return x.morning;
    if (h < 17) return x.afternoon;
    return x.evening;
  };

  // Simple 14-point trend from orders (period-independent, always last 14 days) for the "performance" chart
  const trendDays = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return d;
  });
  const trendRevenue = trendDays.map((d) => {
    const dayTotal = orders
      .filter((o) => o.status !== 'CANCELLED' && new Date(o.createdAt).toDateString() === d.toDateString())
      .reduce((sum, o) => sum + (o.totalPrice || o.total || 0), 0);
    return { date: d, revenue: dayTotal };
  });
  const maxTrendRevenue = Math.max(...trendRevenue.map((d) => d.revenue), 1);
  const hasAnySales = trendRevenue.some((d) => d.revenue > 0);
  const shortDate = (d?: Date) => d?.toLocaleDateString(locale, { day: 'numeric', month: 'short' });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-28 md:pb-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-1 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-night">{x.title}</h1>
          <p className="text-night/50 text-sm mt-0.5">
            {greeting()}, {session?.user?.name?.split(' ')[0] || x.there} 👋
          </p>
        </div>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="text-sm font-semibold border border-night/15 rounded-full px-4 py-2 bg-white text-night"
        >
          {Object.entries(x.periods).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Promote banner */}
      <Link
        href="/dashboard/business/billing"
        className="flex items-center gap-3 bg-clay-50 border border-clay-500/20 rounded-2xl p-4 mt-5 hover:bg-clay-50/70 transition"
      >
        <div className="w-10 h-10 rounded-full bg-clay-500 text-white flex items-center justify-center shrink-0">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
        </div>
        <div className="flex-1">
          <p className="font-semibold text-night text-sm">{x.promoteTitle}</p>
          <p className="text-night/60 text-xs">{x.promoteBody}</p>
        </div>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-night/40 shrink-0">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </Link>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 mb-8">
        <div className="card p-4">
          <div className="w-9 h-9 rounded-full bg-market-500 text-white flex items-center justify-center mb-3">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 3v18h18" />
              <path d="M7 15l4-4 3 3 5-6" />
            </svg>
          </div>
          <p className="text-xs text-night/50 font-medium">{x.totalSales}</p>
          <p className="font-display text-lg font-bold text-night mt-0.5">
            {closingLoading ? '…' : formatTZS(closing?.revenue || 0)}
          </p>
        </div>

        <div className="card p-4">
          <div className="w-9 h-9 rounded-full bg-market-100 text-market-600 flex items-center justify-center mb-3">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 8h12l1 12H5L6 8z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
          </div>
          <p className="text-xs text-night/50 font-medium">{x.orders}</p>
          <p className="font-display text-lg font-bold text-night mt-0.5">{periodOrders.length}</p>
        </div>

        <div className="card p-4">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center mb-3 ${
              (closing?.profit || 0) >= 0 ? 'bg-teal-500 text-white' : 'bg-clay-500 text-white'
            }`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="6" width="20" height="14" rx="2" />
              <path d="M2 10h20" />
              <circle cx="17" cy="15" r="1.5" fill="currentColor" />
            </svg>
          </div>
          <p className="text-xs text-night/50 font-medium">
            {closing?.hasIncompleteCostData ? x.estEarnings : x.netEarnings}
          </p>
          <p className={`font-display text-lg font-bold mt-0.5 ${(closing?.profit || 0) >= 0 ? 'text-teal-600' : 'text-clay-600'}`}>
            {closingLoading ? '…' : formatTZS(closing?.profit || 0)}
          </p>
          <p className="text-[10px] text-night/40 mt-0.5">
            {closingLoading ? '' : (closing?.profit || 0) >= 0 ? x.profit : x.loss}
          </p>
        </div>

        <Link href="/dashboard/business/stock" className="card p-4 block hover:shadow-md transition">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center mb-3 ${lowStockList.length > 0 ? 'bg-clay-500 text-white' : 'bg-market-100 text-market-600'}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 8l-9-5-9 5 9 5 9-5z" />
              <path d="M3 8v8l9 5 9-5V8" />
            </svg>
          </div>
          <p className="text-xs text-night/50 font-medium">{x.lowStock}</p>
          <p className="font-display text-lg font-bold text-night mt-0.5">{lowStockList.length}</p>
        </Link>
      </div>

      {closing?.hasIncompleteCostData && <p className="text-xs text-night/40 -mt-5 mb-6">{x.costNote}</p>}

      {/* Store health */}
      {analytics?.storeHealth && analytics.storeHealth.percent < 100 && (
        <Link
          href="/dashboard/business/settings"
          className="flex items-center gap-3 bg-market-50 border border-night/10 rounded-2xl p-4 mb-8 hover:bg-market-50/70 transition"
        >
          <div className="w-10 h-10 rounded-full bg-market-500 text-white flex items-center justify-center shrink-0 font-bold text-xs">
            {analytics.storeHealth.percent}%
          </div>
          <div className="flex-1">
            <p className="font-semibold text-night text-sm">
              {x.health}: {analytics.storeHealth.percent}%
            </p>
            <p className="text-night/50 text-xs">{x.itemsLeft(healthLeft)}</p>
          </div>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-night/40 shrink-0">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </Link>
      )}

      {/* Sales performance */}
      <div className="card p-5 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-night">{x.performance}</h2>
          <span className="text-xs text-night/40">{x.last14}</span>
        </div>
        {hasAnySales ? (
          <>
            <div className="flex items-end gap-1.5 h-32">
              {trendRevenue.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center justify-end h-full group relative">
                  <div
                    className="w-full bg-market-500 rounded-t hover:bg-market-600 transition"
                    style={{ height: `${Math.max((d.revenue / maxTrendRevenue) * 100, d.revenue > 0 ? 4 : 0)}%` }}
                    title={`${shortDate(d.date)}: ${formatTZS(d.revenue)}`}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between text-[10px] text-night/40 mt-2">
              <span>{shortDate(trendRevenue[0]?.date)}</span>
              <span>{shortDate(trendRevenue[trendRevenue.length - 1]?.date)}</span>
            </div>
          </>
        ) : (
          <div className="h-32 flex items-center justify-center text-center px-4">
            <p className="text-night/40 text-sm">{x.noSales}</p>
          </div>
        )}
      </div>

      {/* Low stock alert — with days-remaining intelligence */}
      {lowStockList.length > 0 && (
        <div className="bg-clay-50 border border-clay-500/20 rounded-2xl p-4 mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-clay-500 text-white flex items-center justify-center shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 9v4M12 17h.01" />
                <path d="M10.3 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.7 3.86a2 2 0 0 0-3.4 0z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-clay-700 text-sm">{x.lowAlert}</p>
              <p className="text-clay-600 text-xs">{x.lowCount(lowStockList.length)}</p>
            </div>
          </div>
          <div className="space-y-2">
            {lowStockList.slice(0, 3).map((p: any) => (
              <div key={p.id} className="flex items-center justify-between text-xs bg-white/60 rounded-lg px-3 py-2">
                <span className="font-medium">{p.name} · {x.qtyLeft(p.quantity)}</span>
                <span className="text-clay-600">
                  {p.estimatedDaysRemaining !== null ? x.daysLeft(p.estimatedDaysRemaining) : x.noHistory}
                </span>
              </div>
            ))}
          </div>
          <Link href="/dashboard/business/stock" className="btn btn-outline text-xs mt-3 inline-block">
            {x.viewStock}
          </Link>
        </div>
      )}

      {/* Recent orders */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-night">{x.recent}</h2>
        <Link href="/dashboard/business/orders" className="text-sm text-market-500 font-semibold">{x.viewAll}</Link>
      </div>

      {loading ? (
        <p className="text-night/50 text-sm">{x.loading}</p>
      ) : orders.length === 0 ? (
        <p className="text-night/50 text-sm">{x.noOrders}</p>
      ) : (
        <div className="card divide-y divide-night/10 mb-8">
          {orders.slice(0, 5).map((o) => (
            <div key={o.id} className="p-4 flex items-center justify-between text-sm">
              <div>
                <p className="font-semibold text-night">{o.customer?.name || x.customer}</p>
                <p className="text-night/50">
                  {o.items?.map((i: any) => `${i.quantity}× ${i.product?.name || x.product}`).join(', ') || x.noItems}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-night">{formatTZS(o.totalPrice || o.total || 0)}</p>
                <span className={`badge ${
                  o.status === 'NEW' ? 'bg-market-100 text-market-600' :
                  o.status === 'CANCELLED' ? 'bg-clay-50 text-clay-600' :
                  'bg-teal-50 text-teal-600'
                }`}>{statusLabels[o.status || 'NEW'] || o.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Link href="/dashboard/business/products/new" className="btn btn-primary flex items-center justify-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
          {x.addProduct}
        </Link>
        <Link href="/dashboard/business/orders" className="btn border border-night/15 bg-white hover:bg-night/5 flex items-center justify-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 3h9l3 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
          </svg>
          {x.orders}
        </Link>
        <Link href="/messages" className="btn border border-night/15 bg-white hover:bg-night/5 flex items-center justify-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
          {x.messages}
        </Link>
        <Link href="/dashboard/business/analytics" className="btn border border-night/15 bg-white hover:bg-night/5 flex items-center justify-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 3v18h18" />
            <path d="M7 15l4-4 3 3 5-6" />
          </svg>
          {x.analytics}
        </Link>
      </div>
    </div>
  );
}