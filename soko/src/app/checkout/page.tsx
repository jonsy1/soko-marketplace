
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCart } from '@/components/CartContext';
import Link from 'next/link';
import { useTranslation } from '@/components/LanguageProvider';
import { getStoredRefCode } from '@/components/RefCapture';

const TEXT = {
  en: {
    redirecting: 'Redirecting...',
    emptyTitle: 'Your cart is empty',
    emptyBody: 'Add some products before checking out.',
    continueShopping: 'Continue Shopping',
    checkout: 'Checkout',
    deliveryMethod: 'Delivery Method',
    pickup: 'Pickup',
    delivery: 'Delivery',
    deliveryAddress: 'Delivery Address',
    addressPlaceholder: 'Enter your full delivery address...',
    orderNote: 'Order Note (Optional)',
    notePlaceholder: 'Any special instructions...',
    placeOrder: 'Place Order',
    placingOrder: 'Placing Order...',
    orderSummary: 'Order Summary',
    subtotal: 'Subtotal',
    total: 'Total',
    backToCart: '← Back to Cart',
    failedOrder: 'Failed to place order',
    wentWrong: 'Something went wrong. Please try again.',
    orderedOk: 'Already ordered',
    failedFor: 'Could not order',
    remaining: 'The items that failed are still in your cart. Fix the issue and try again.',
  },
  sw: {
    redirecting: 'Inakuelekeza...',
    emptyTitle: 'Kapu lako ni tupu',
    emptyBody: 'Weka bidhaa kwenye kapu kabla ya kulipia.',
    continueShopping: 'Endelea Kununua',
    checkout: 'Kamilisha Oda',
    deliveryMethod: 'Njia ya Kupokea',
    pickup: 'Kuchukua mwenyewe',
    delivery: 'Kuletewa',
    deliveryAddress: 'Anwani ya Kuletewa',
    addressPlaceholder: 'Andika anwani yako kamili ya kuletewa...',
    orderNote: 'Maelezo ya Oda (Si lazima)',
    notePlaceholder: 'Maelekezo yoyote maalum...',
    placeOrder: 'Weka Oda',
    placingOrder: 'Inaweka Oda...',
    orderSummary: 'Muhtasari wa Oda',
    subtotal: 'Jumla ndogo',
    total: 'Jumla',
    backToCart: '← Rudi kwenye Kapu',
    failedOrder: 'Imeshindwa kuweka oda',
    wentWrong: 'Kuna tatizo. Tafadhali jaribu tena.',
    orderedOk: 'Zilizowekwa oda tayari',
    failedFor: 'Imeshindwa kuweka oda ya',
    remaining: 'Bidhaa zilizoshindwa bado ziko kwenye kapu lako. Rekebisha tatizo kisha jaribu tena.',
  },
};

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, clearCart, removeItem } = useCart();
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [loading, setLoading] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState('CUSTOMER_PICKUP');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const finishedRef = useRef(false);

  useEffect(() => {
    if (!session) {
      router.push('/login?return=/checkout');
    }
  }, [session, router]);

  useEffect(() => {
    if (items.length === 0 && session && !finishedRef.current) {
      router.push('/');
    }
  }, [items, session, router]);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handlePlaceOrder = async () => {
    if (items.length === 0) return;
    setLoading(true);
    setError('');
    setInfo('');

    const placed: string[] = [];
    const refCode = getStoredRefCode();

    try {
      for (const item of items) {
        const finalNote =
          deliveryMethod === 'SELLER_DELIVERY' && address.trim()
            ? `${note ? note + ' - ' : ''}Delivery address: ${address.trim()}`
            : note || '';

        let res: Response;
        try {
          res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              productId: item.productId,
              quantity: item.quantity,
              deliveryOption: deliveryMethod,
              note: finalNote,
              refCode: refCode || undefined,
            }),
          });
        } catch {
          if (placed.length > 0) setInfo(`${x.orderedOk}: ${placed.join(', ')}. ${x.remaining}`);
          setError(`${x.failedFor} "${item.name}": ${x.wentWrong}`);
          return;
        }

        // Read the body once, as text, then try to parse it as JSON.
        const rawBody = await res.text();
        let data: any = {};
        try {
          data = rawBody ? JSON.parse(rawBody) : {};
        } catch {
          // Response wasn't JSON - continue with an empty object.
        }

        if (!res.ok) {
          if (placed.length > 0) setInfo(`${x.orderedOk}: ${placed.join(', ')}. ${x.remaining}`);
          setError(`${x.failedFor} "${item.name}": ${data.error || x.failedOrder}`);
          return;
        }

        // This item is ordered: take it out of the cart right away so it
        // can never be ordered a second time.
        placed.push(item.name);
        removeItem(item.productId);
      }

      // Every item was ordered.
      finishedRef.current = true;
      clearCart();
      router.push('/orders');
    } catch (err: any) {
      setError(err?.message || x.wentWrong);
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return <div className="max-w-6xl mx-auto px-4 py-20 text-center text-night/60">{x.redirecting}</div>;
  }

  if (items.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">🛒</div>
        <h1 className="text-2xl font-bold text-night">{x.emptyTitle}</h1>
        <p className="text-night/50 mt-2">{x.emptyBody}</p>
        <Link href="/" className="inline-block mt-6 px-6 py-3 bg-night text-white rounded-xl hover:bg-market-500 transition">
          {x.continueShopping}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-24 md:pb-8">
      <h1 className="text-2xl font-bold text-night mb-6">{x.checkout}</h1>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <div className="mb-6">
            <label className="block text-sm font-medium text-night/60 mb-2">{x.deliveryMethod}</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setDeliveryMethod('CUSTOMER_PICKUP')}
                className={`p-4 rounded-xl border-2 text-center transition ${
                  deliveryMethod === 'CUSTOMER_PICKUP'
                    ? 'border-market-500 bg-market-50'
                    : 'border-night/15 hover:border-night/30'
                }`}
              >
                <span className="text-2xl block">📦</span>
                <span className="text-sm font-medium">{x.pickup}</span>
              </button>
              <button
                onClick={() => setDeliveryMethod('SELLER_DELIVERY')}
                className={`p-4 rounded-xl border-2 text-center transition ${
                  deliveryMethod === 'SELLER_DELIVERY'
                    ? 'border-market-500 bg-market-50'
                    : 'border-night/15 hover:border-night/30'
                }`}
              >
                <span className="text-2xl block">🚚</span>
                <span className="text-sm font-medium">{x.delivery}</span>
              </button>
            </div>
          </div>

          {deliveryMethod === 'SELLER_DELIVERY' && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-night/60 mb-1">{x.deliveryAddress}</label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={x.addressPlaceholder}
                className="w-full rounded-xl px-4 py-3 border border-night/15 focus:border-market-500 focus:ring-1 focus:ring-market-500 outline-none transition resize-none"
                rows={3}
                required
              />
            </div>
          )}

          <div className="mb-6">
            <label className="block text-sm font-medium text-night/60 mb-1">{x.orderNote}</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={x.notePlaceholder}
              className="w-full rounded-xl px-4 py-3 border border-night/15 focus:border-market-500 focus:ring-1 focus:ring-market-500 outline-none transition"
            />
          </div>

          {info && (
            <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-xl text-sm">
              ✅ {info}
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm">
              ❌ {error}
            </div>
          )}

          <button
            onClick={handlePlaceOrder}
            disabled={loading || (deliveryMethod === 'SELLER_DELIVERY' && !address.trim())}
            className="w-full py-3 bg-night text-white rounded-xl font-semibold hover:bg-market-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? x.placingOrder : x.placeOrder}
          </button>
        </div>

        <div className="bg-market-50 rounded-2xl p-6 h-fit">
          <h2 className="font-semibold text-night mb-4">{x.orderSummary}</h2>

          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.productId} className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-lg">📦</div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-night">{item.name}</p>
                  <p className="text-xs text-night/40">{item.quantity} × TZS {Number(item.price).toLocaleString()}</p>
                </div>
                <p className="font-semibold text-night text-sm">TZS {Number(item.price * item.quantity).toLocaleString()}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-night/10 mt-4 pt-4">
            <div className="flex justify-between"><span className="text-night/60">{x.subtotal}</span><span className="font-semibold">TZS {Number(total).toLocaleString()}</span></div>
            <div className="flex justify-between mt-1"><span className="text-night/60">{x.delivery}</span><span className="text-night/60">TZS 0</span></div>
            <div className="flex justify-between mt-3 pt-3 border-t border-night/10">
              <span className="font-bold text-night">{x.total}</span>
              <span className="font-bold text-night text-lg">TZS {Number(total).toLocaleString()}</span>
            </div>
          </div>

          <Link href="/cart" className="block text-center text-sm text-night/40 hover:text-night/60 transition mt-4">
            {x.backToCart}
          </Link>
        </div>
      </div>
    </div>
  );
}