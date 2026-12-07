'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    title: 'Delivery Estimator',
    intro: 'Estimates are approximate, based on typical delivery times for the distance involved, not live tracking.',
    searchLabel: 'Search for a shop',
    searchPlaceholder: 'Type a shop name...',
    searching: 'Searching...',
    deliveryMethod: 'Delivery method',
    pickup: 'Customer pickup',
    sellerDelivery: 'Seller delivery',
    meet: 'Meet directly',
    estimatedTime: 'Estimated time',
    pickupText: 'Ready whenever the shop is open. Visit anytime to collect your order.',
    meetText: 'Time depends on what you and the seller agree on after placing the order.',
    approx: 'Approx.',
    kmFromYou: 'km from you',
    unavailable: 'Estimate unavailable - shop location not set',
    t1: '30 - 60 minutes (typical for this distance)',
    t2: '1 - 2 hours (typical for this distance)',
    t3: '2 - 4 hours (typical for this distance)',
    t4: 'Same day, depending on the seller (long distance)',
  },
  sw: {
    title: 'Makadirio ya Usafirishaji',
    intro: 'Makadirio ni ya takriban, kulingana na muda wa kawaida wa kuleta kwa umbali husika, si ufuatiliaji wa moja kwa moja.',
    searchLabel: 'Tafuta duka',
    searchPlaceholder: 'Andika jina la duka...',
    searching: 'Inatafuta...',
    deliveryMethod: 'Njia ya kupokea',
    pickup: 'Kuchukua mwenyewe',
    sellerDelivery: 'Muuzaji kuleta',
    meet: 'Kukutana moja kwa moja',
    estimatedTime: 'Muda unaokadiriwa',
    pickupText: 'Tayari wakati wowote duka likiwa wazi. Nenda wakati wowote kuchukua oda yako.',
    meetText: 'Muda unategemea mtakachokubaliana na muuzaji baada ya kuweka oda.',
    approx: 'Takriban',
    kmFromYou: 'km kutoka ulipo',
    unavailable: 'Makadirio hayapatikani - eneo la duka halijawekwa',
    t1: 'Dakika 30 - 60 (kawaida kwa umbali huu)',
    t2: 'Saa 1 - 2 (kawaida kwa umbali huu)',
    t3: 'Saa 2 - 4 (kawaida kwa umbali huu)',
    t4: 'Siku hiyo hiyo, kulingana na muuzaji (umbali mrefu)',
  },
};

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function DeliveryEstimatorPage() {
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [query, setQuery] = useState('');
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const [deliveryOption, setDeliveryOption] = useState<'CUSTOMER_PICKUP' | 'SELLER_DELIVERY' | 'MEET_DIRECTLY'>(
    'CUSTOMER_PICKUP'
  );
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  function estimateForDelivery(distanceKm: number | null) {
    if (distanceKm === null) return x.unavailable;
    if (distanceKm < 3) return x.t1;
    if (distanceKm < 8) return x.t2;
    if (distanceKm < 20) return x.t3;
    return x.t4;
  }

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {},
      { enableHighAccuracy: true }
    );
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setBusinesses([]);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      fetch(`/api/businesses?nearby=1`)
        .then((r) => r.json())
        .then((data) => {
          const filtered = (Array.isArray(data) ? data : []).filter((b: any) =>
            b.name.toLowerCase().includes(query.trim().toLowerCase())
          );
          setBusinesses(filtered.slice(0, 8));
        })
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const distanceKm =
    selected && userLocation && selected.latitude && selected.longitude
      ? haversineKm(userLocation.lat, userLocation.lng, selected.latitude, selected.longitude)
      : null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 mb-5">
        <Link href="/buyer-tools" className="text-night/40 hover:text-night/70">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
        <h1 className="font-display text-2xl font-bold text-night">{x.title}</h1>
      </div>
      <p className="text-night/50 text-sm mb-6">{x.intro}</p>

      <div className="card p-5 mb-5">
        <label className="label mb-2">{x.searchLabel}</label>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(null);
          }}
          placeholder={x.searchPlaceholder}
          className="input w-full"
        />

        {loading && <p className="text-xs text-night/40 mt-2">{x.searching}</p>}

        {!selected && businesses.length > 0 && (
          <div className="mt-3 space-y-1">
            {businesses.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  setSelected(b);
                  setQuery(b.name);
                  setBusinesses([]);
                }}
                className="w-full text-left px-3 py-2 rounded-xl hover:bg-market-50 transition text-sm"
              >
                <span className="font-medium">{b.name}</span>
                <span className="text-night/40 text-xs ml-2">{b.location}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-4">
            {selected.logoUrl ? (
              <img src={selected.logoUrl} alt={selected.name} className="w-12 h-12 rounded-xl object-cover" />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-market-50 flex items-center justify-center text-market-300">🏪</div>
            )}
            <div>
              <p className="font-semibold text-night">{selected.name}</p>
              <p className="text-xs text-night/50">{selected.location}</p>
            </div>
          </div>

          <label className="label mb-2">{x.deliveryMethod}</label>
          <div className="flex flex-col gap-2 mb-5">
            <button
              onClick={() => setDeliveryOption('CUSTOMER_PICKUP')}
              className={`text-left px-4 py-3 rounded-xl border text-sm transition ${
                deliveryOption === 'CUSTOMER_PICKUP' ? 'border-market-500 bg-market-50' : 'border-night/10'
              }`}
            >
              {x.pickup}
            </button>
            <button
              onClick={() => setDeliveryOption('SELLER_DELIVERY')}
              className={`text-left px-4 py-3 rounded-xl border text-sm transition ${
                deliveryOption === 'SELLER_DELIVERY' ? 'border-market-500 bg-market-50' : 'border-night/10'
              }`}
            >
              {x.sellerDelivery}
            </button>
            <button
              onClick={() => setDeliveryOption('MEET_DIRECTLY')}
              className={`text-left px-4 py-3 rounded-xl border text-sm transition ${
                deliveryOption === 'MEET_DIRECTLY' ? 'border-market-500 bg-market-50' : 'border-night/10'
              }`}
            >
              {x.meet}
            </button>
          </div>

          <div className="bg-market-50 rounded-2xl p-4">
            <p className="text-xs text-night/50 font-semibold uppercase mb-1">{x.estimatedTime}</p>
            {deliveryOption === 'CUSTOMER_PICKUP' && <p className="text-sm text-night">{x.pickupText}</p>}
            {deliveryOption === 'SELLER_DELIVERY' && (
              <>
                <p className="text-sm text-night">{estimateForDelivery(distanceKm)}</p>
                {distanceKm !== null && (
                  <p className="text-xs text-night/40 mt-1">
                    {x.approx} {distanceKm.toFixed(1)} {x.kmFromYou}
                  </p>
                )}
              </>
            )}
            {deliveryOption === 'MEET_DIRECTLY' && <p className="text-sm text-night">{x.meetText}</p>}
          </div>
        </div>
      )}
    </div>
  );
}