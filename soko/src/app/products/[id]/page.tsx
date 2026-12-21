'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { useTranslation } from '@/components/LanguageProvider';
import { useCart } from '@/components/CartContext';
import LocateShop from '@/components/LocateShop';
import { getEffectivePrice, hasRealDiscount } from '@/lib/pricing';
import { getStoredRefCode } from '@/components/RefCapture';

function formatTZS(n: number) {
  return 'TZS ' + Math.round(n).toLocaleString('en-US');
}

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = useSession();
  const { t } = useTranslation();
  const { addItem } = useCart();
  const [product, setProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [delivery, setDelivery] = useState('CUSTOMER_PICKUP');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [placing, setPlacing] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((r) => r.json())
      .then(setProduct);
  }, [id]);

  useEffect(() => {
    if (!session?.user) return;
    fetch('/api/wishlist')
      .then((r) => r.json())
      .then((items) => {
        if (Array.isArray(items)) {
          setInWishlist(items.some((i: any) => i.product.id === id));
        }
      })
      .catch(() => {});
  }, [id, session]);

  async function toggleWishlist() {
    if (!session?.user) {
      router.push('/login');
      return;
    }
    setWishlistBusy(true);
    try {
      if (inWishlist) {
        const res = await fetch(`/api/wishlist?productId=${id}`, { method: 'DELETE' });
        if (res.ok) setInWishlist(false);
      } else {
        const res = await fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId: id }),
        });
        if (res.ok) setInWishlist(true);
      }
    } finally {
      setWishlistBusy(false);
    }
  }

  async function handleShare() {
    if (!product) return;
    const link = window.location.origin + '/products/' + product.id;
    const shownPrice = getEffectivePrice(product.price, product.discountPercent);
    const text = 'Angalia ' + product.name + ' - ' + formatTZS(shownPrice) + ' kwenye Soko: ' + link;
    if (typeof navigator !== 'undefined' && (navigator as any).share) {
      try {
        await (navigator as any).share({ title: product.name, text: text, url: link });
        return;
      } catch (err: any) {
        // The person closed the share sheet: do nothing.
        if (err && err.name === 'AbortError') return;
      }
    }
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  }

  async function placeOrder() {
    setError('');
    setSuccess('');
    if (!session?.user) {
      router.push('/login');
      return;
    }
    setPlacing(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: id,
          quantity,
          deliveryOption: delivery,
          note,
          refCode: getStoredRefCode() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Could not place order.');
        return;
      }
      setSuccess(t.product.orderSuccess);
    } catch {
      setError('Could not place order. Check your connection and try again.');
    } finally {
      setPlacing(false);
    }
  }

  function handleAddToCart() {
    if (!session?.user) {
      router.push('/login');
      return;
    }
    addItem(
      {
        productId: product.id,
        name: product.name,
        price: getEffectivePrice(product.price, product.discountPercent),
        imageUrl: product.imageUrl || null,
        maxQuantity: product.quantity,
        businessId: product.business.id,
        businessName: product.business.name,
      },
      quantity
    );
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 1500);
  }

  if (!product) return <div className="max-w-5xl mx-auto px-4 py-16 text-night/50">{t.product.loading}</div>;
  if (product.error) return <div className="max-w-5xl mx-auto px-4 py-16">{t.product.notFound}</div>;

  const hasDiscount = hasRealDiscount(product.discountPercent);
  const discounted = getEffectivePrice(product.price, product.discountPercent);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-10">
      <div>
        <div
          className="aspect-square bg-market-100 rounded-card overflow-hidden relative flex items-center justify-center"
          style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none', userSelect: 'none' }}
        >
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
              draggable={false}
              className="object-cover pointer-events-none"
            />
          ) : (
            <span className="text-market-600 font-display text-6xl font-bold opacity-40 pointer-events-none">
              {product.name?.[0]?.toUpperCase()}
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist();
            }}
            disabled={wishlistBusy}
            aria-label="Save to wishlist"
            style={{ touchAction: 'manipulation' }}
            className={`absolute top-3 right-3 z-10 w-11 h-11 rounded-full flex items-center justify-center shadow-md transition ${
              inWishlist ? 'bg-clay-500 text-white' : 'bg-white/90 text-night/50 hover:text-clay-500'
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill={inWishlist ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
            </svg>
          </button>
        </div>

        {product.business && (
          <LocateShop
            businessId={product.business.id}
            businessName={product.business.name}
            latitude={product.business.latitude || null}
            longitude={product.business.longitude || null}
            location={product.business.location}
          />
        )}
      </div>

      <div>
        <Link href={`/business/${product.business.slug}`} className="text-sm text-teal-600 font-semibold">
          {product.business.name} · {product.business.location}
        </Link>
        <h1 className="font-display text-2xl font-bold mt-2">{product.name}</h1>
        <div className="flex items-center gap-3 mt-2 flex-wrap">
          {hasDiscount ? (
            <>
              <span className="text-clay-500 font-bold text-2xl">{formatTZS(discounted)}</span>
              <span className="text-night/40 text-base line-through">{formatTZS(product.price)}</span>
              <span className="badge bg-clay-50 text-clay-600">-{product.discountPercent}% OFF</span>
            </>
          ) : (
            <span className="text-clay-500 font-bold text-2xl">{formatTZS(product.price)}</span>
          )}
        </div>
        {product.category && (
          <span className="badge bg-market-100 text-market-600 mt-2">{product.category.name}</span>
        )}
        <p className="text-night/70 text-sm mt-4 whitespace-pre-line">
          {product.description || t.product.noDescription}
        </p>
        <p className="text-sm text-night/50 mt-2">
          {product.quantity > 0 ? `${product.quantity} ${t.product.inStock}` : t.product.outOfStock}
        </p>

        <div className="card p-5 mt-6 space-y-4">
          <h2 className="font-semibold">{t.product.placeOrder}</h2>
          {error && <div className="text-sm bg-clay-50 text-clay-600 px-3 py-2 rounded-card">{error}</div>}
          {success && (
            <div className="text-sm bg-teal-50 text-teal-600 px-3 py-2 rounded-card">{success}</div>
          )}
          {!success && (
            <>
              <div>
                <label className="label">{t.product.quantity}</label>
                <input
                  type="number"
                  min={1}
                  max={product.quantity || 1}
                  className="input"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                />
              </div>
              <div>
                <label className="label">{t.product.deliveryOption}</label>
                <select className="input" value={delivery} onChange={(e) => setDelivery(e.target.value)}>
                  {product.business.offersDelivery && (
                    <option value="SELLER_DELIVERY">{t.product.sellerDelivery}</option>
                  )}
                  <option value="CUSTOMER_PICKUP">{t.product.pickup}</option>
                  <option value="MEET_DIRECTLY">{t.product.meetDirectly}</option>
                </select>
              </div>
              <div>
                <label className="label">{t.product.noteOptional}</label>
                <textarea
                  className="input"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t.product.notePlaceholder}
                />
              </div>
              <button
                className="btn btn-primary w-full"
                disabled={placing || product.quantity < 1}
                onClick={placeOrder}
              >
                {placing
                  ? t.product.placing
                  : product.quantity < 1
                  ? t.product.outOfStock
                  : `${t.product.order} · ${formatTZS(discounted * quantity)}`}
              </button>
              <button
                className={`btn w-full border ${
                  addedToCart
                    ? 'border-teal-500 bg-teal-50 text-teal-600'
                    : 'border-night/15 bg-white hover:bg-night/5'
                }`}
                disabled={product.quantity < 1}
                onClick={handleAddToCart}
              >
                {addedToCart ? `✓ ${t.product.addedToCart}` : `🛒 ${t.product.addToCart}`}
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="btn w-full border border-night/15 bg-white hover:bg-night/5 mt-3 flex items-center justify-center gap-2"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
          </svg>
          Share
        </button>
      </div>
    </div>
  );
}