'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ShopQRCode from '@/components/ShopQRCode';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    loading: 'Loading…',
    title: 'Store settings',
    saved: 'Saved.',
    name: 'Business name',
    description: 'Description',
    location: 'Location',
    pin: 'Shop pin (for "Get Directions")',
    locating: 'Locating…',
    useLocation: '📍 Use my current location',
    pinSet: 'Location pin set',
    pinHelp: 'Stand at your shop when you tap this, so customers can navigate straight to you.',
    noGeo: 'Your browser does not support location.',
    geoFail: 'Could not get your location. Please allow location access.',
    phone: 'Phone / WhatsApp',
    logo: 'Logo URL',
    delivery: 'I offer delivery to customers',
    status: 'Shop status',
    openText: "Your shop is visible to customers. Close it if you need to stop selling on Soko for a while — customers won't see your shop or products until you reopen it.",
    closedText: "Your shop is closed and hidden from customers. Reopen it whenever you're ready to sell again.",
    close: 'Temporarily close my shop',
    reopen: 'Reopen my shop',
    saving: 'Saving…',
    save: 'Save changes',
    tools: 'Promotion tools',
    toolsText: 'Use these to invite your regular customers to order through Soko, so you no longer answer "how much?" every day.',
    priceList: '🖼️ Download price list (for WhatsApp Status)',
  },
  sw: {
    loading: 'Inapakia…',
    title: 'Mipangilio ya duka',
    saved: 'Imehifadhiwa.',
    name: 'Jina la biashara',
    description: 'Maelezo',
    location: 'Mahali',
    pin: 'Alama ya duka kwenye ramani (kwa ajili ya maelekezo)',
    locating: 'Inatafuta…',
    useLocation: '📍 Tumia eneo nilipo sasa',
    pinSet: 'Alama ya eneo imewekwa',
    pinHelp: 'Bonyeza hapa ukiwa dukani kwako, ili wateja waelekezwe moja kwa moja.',
    noGeo: 'Kivinjari chako hakiwezi kutambua eneo.',
    geoFail: 'Imeshindwa kupata eneo lako. Tafadhali ruhusu eneo.',
    phone: 'Simu / WhatsApp',
    logo: 'Kiungo cha nembo (Logo URL)',
    delivery: 'Ninawapelekea wateja bidhaa',
    status: 'Hali ya duka',
    openText: 'Duka lako linaonekana kwa wateja. Lifunge kama unahitaji kusitisha kuuza kwa muda. Wateja hawataona duka wala bidhaa mpaka ulifungue tena.',
    closedText: 'Duka lako limefungwa na halionekani kwa wateja. Lifungue ukiwa tayari kuuza tena.',
    close: 'Funga duka kwa muda',
    reopen: 'Fungua duka tena',
    saving: 'Inahifadhi…',
    save: 'Hifadhi mabadiliko',
    tools: 'Vifaa vya Kutangaza',
    toolsText: 'Tumia hivi kuwaambia wateja wako wa kawaida waanze kuagiza kupitia Soko, bila kujibu "bei gani" tena kila siku.',
    priceList: '🖼️ Pakua Bei List (kwa WhatsApp Status)',
  },
};

export default function BusinessSettingsPage() {
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [businessId, setBusinessId] = useState('');
  const [slug, setSlug] = useState('');
  const [form, setForm] = useState<any>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState<'' | 'noGeo' | 'geoFail'>('');

  useEffect(() => {
    fetch(`/api/businesses/me`)
      .then((r) => r.json())
      .then((b) => {
        if (b?.id) {
          setBusinessId(b.id);
          setSlug(b.slug);
          setForm({
            name: b.name,
            description: b.description || '',
            location: b.location,
            latitude: b.latitude || null,
            longitude: b.longitude || null,
            phone: b.phone,
            offersDelivery: b.offersDelivery,
            logoUrl: b.logoUrl || '',
            isOpen: b.isOpen,
          });
        }
      });
  }, []);

  function getMyLocation() {
    setLocateError('');
    if (!navigator.geolocation) {
      setLocateError('noGeo');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f: any) => ({
          ...f,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }));
        setLocating(false);
      },
      () => {
        setLocateError('geoFail');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSaved(false);
    await fetch(`/api/businesses/${businessId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setLoading(false);
    setSaved(true);
  }

  if (!form) return <div className="max-w-lg mx-auto px-4 py-10 text-night/50">{x.loading}</div>;

  return (
    <div className="max-w-lg mx-auto px-4 py-10 space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold mb-6">{x.title}</h1>
        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          {saved && <div className="text-sm bg-teal-50 text-teal-600 px-3 py-2 rounded-card">{x.saved}</div>}
          <div>
            <label className="label">{x.name}</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">{x.description}</label>
            <textarea
              className="input"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div>
            <label className="label">{x.location}</label>
            <input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>

          <div className="bg-market-50 rounded-card p-4 border border-night/10">
            <label className="label mb-2">{x.pin}</label>
            <button
              type="button"
              onClick={getMyLocation}
              disabled={locating}
              className="btn border border-night/15 bg-white hover:bg-night/5 w-full"
            >
              {locating ? x.locating : x.useLocation}
            </button>
            {locateError && <p className="text-xs text-clay mt-2">{x[locateError]}</p>}
            {form.latitude && form.longitude && (
              <p className="text-xs text-teal-600 mt-2">
                ✓ {x.pinSet} ({form.latitude.toFixed(5)}, {form.longitude.toFixed(5)})
              </p>
            )}
            <p className="text-xs text-night/50 mt-2">{x.pinHelp}</p>
          </div>

          <div>
            <label className="label">{x.phone}</label>
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="label">{x.logo}</label>
            <input className="input" value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.offersDelivery}
              onChange={(e) => setForm({ ...form, offersDelivery: e.target.checked })}
            />
            {x.delivery}
          </label>
          <div className={`rounded-card p-4 border ${form.isOpen ? 'bg-market-50 border-night/10' : 'bg-clay/5 border-clay/20'}`}>
            <label className="label mb-1">{x.status}</label>
            <p className="text-xs text-night/50 mb-3">{form.isOpen ? x.openText : x.closedText}</p>
            <button
              type="button"
              onClick={async () => {
                const next = !form.isOpen;
                setForm((f: any) => ({ ...f, isOpen: next }));
                await fetch(`/api/businesses/${businessId}`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ isOpen: next }),
                });
              }}
              className={form.isOpen ? 'btn btn-outline !text-clay !border-clay/30 w-full' : 'btn btn-primary w-full'}
            >
              {form.isOpen ? x.close : x.reopen}
            </button>
          </div>

          <button className="btn btn-primary w-full" disabled={loading}>
            {loading ? x.saving : x.save}
          </button>
        </form>
      </div>

      <div>
        <h2 className="font-display text-xl font-bold mb-1">{x.tools}</h2>
        <p className="text-night/50 text-sm mb-4">{x.toolsText}</p>

        {slug && (
          <Link href="/api/business/price-list" target="_blank" className="btn btn-primary w-full mb-4">
            {x.priceList}
          </Link>
        )}

        {slug && <ShopQRCode slug={slug} />}
      </div>
    </div>
  );
}