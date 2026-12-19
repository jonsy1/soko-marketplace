'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { upload } from '@vercel/blob/client';
import { compressImage } from '@/lib/compressImage';
import { useTranslation } from '@/components/LanguageProvider';

const MAX_DESC = 300;

const TEXT = {
  en: {
    imageTooBig: 'The image is too large. Choose one under 10 MB.',
    uploadFailed: 'The image could not be uploaded. Please try again.',
    needName: 'Enter the company name.',
    needCategory: 'Choose a category.',
    needDescription: 'Write a short description of your services.',
    needPhone: 'Enter a WhatsApp number.',
    sendFailed: 'Your listing was not sent. Please try again.',
    networkFailed: 'Your listing was not sent. Check your connection and try again.',
    title: 'Advertise your company',
    loginIntro: 'Log in first to advertise your company on Soko. When you finish, you will return here.',
    login: 'Log in',
    register: 'Create account',
    doneTitle: 'Submitted',
    doneBody: 'We will review it within 24 hours, and email you when your listing is approved.',
    backToSoko: 'Back to Soko',
    formIntro: 'Fill in these few details. We review them before they appear to customers.',
    bannerLabel: 'Banner image (optional)',
    bannerHelp: 'One image that advertises your company.',
    addImage: 'Add image',
    uploading: 'Uploading…',
    companyName: 'Company name',
    serviceType: 'Type of service',
    choose: 'Choose',
    shortDesc: 'Short description',
    descPlaceholder: 'Example: We photograph weddings and products. Based in Dar es Salaam.',
    whatsapp: 'WhatsApp number',
    moreDetails: 'More details (optional)',
    area: 'Area',
    areaPlaceholder: 'Example: Kariakoo, Dar es Salaam',
    websiteLabel: 'Website or Instagram',
    websitePlaceholder: 'Example: instagram.com/your_company',
    sending: 'Sending…',
    imageUploading: 'Image uploading…',
    submit: 'Submit listing',
    disclaimer: 'Soko does not verify advertised company services. Customers are advised to verify for themselves.',
  },
  sw: {
    imageTooBig: 'Picha ni kubwa mno. Chagua iliyo chini ya MB 10.',
    uploadFailed: 'Picha haikupakiwa. Jaribu tena.',
    needName: 'Andika jina la kampuni.',
    needCategory: 'Chagua kategoria.',
    needDescription: 'Andika maelezo mafupi ya huduma zako.',
    needPhone: 'Weka namba ya WhatsApp.',
    sendFailed: 'Tangazo halikutumwa. Jaribu tena.',
    networkFailed: 'Tangazo halikutumwa. Angalia mtandao wako na ujaribu tena.',
    title: 'Tangaza kampuni yako',
    loginIntro: 'Ingia kwanza ili utangaze kampuni yako kwenye Soko. Ukimaliza utarudi hapa.',
    login: 'Ingia',
    register: 'Fungua akaunti',
    doneTitle: 'Imewasilishwa',
    doneBody: 'Tutaikagua ndani ya masaa 24, na tutakutumia barua pepe tangazo likikubaliwa.',
    backToSoko: 'Rudi Soko',
    formIntro: 'Jaza maelezo haya machache. Tutayakagua kabla hayajaonekana kwa wateja.',
    bannerLabel: 'Picha ya banner (hiari)',
    bannerHelp: 'Picha moja inayotangaza kampuni yako.',
    addImage: 'Ongeza picha',
    uploading: 'Inapakiwa…',
    companyName: 'Jina la kampuni',
    serviceType: 'Aina ya huduma',
    choose: 'Chagua',
    shortDesc: 'Maelezo mafupi',
    descPlaceholder: 'Mfano: Tunapiga picha za harusi na bidhaa. Tunapatikana Dar es Salaam.',
    whatsapp: 'Namba ya WhatsApp',
    moreDetails: 'Maelezo zaidi (hiari)',
    area: 'Eneo',
    areaPlaceholder: 'Mfano: Kariakoo, Dar es Salaam',
    websiteLabel: 'Tovuti au Instagram',
    websitePlaceholder: 'Mfano: instagram.com/kampuni_yako',
    sending: 'Inatuma…',
    imageUploading: 'Picha inapakiwa…',
    submit: 'Tuma tangazo',
    disclaimer: 'Soko haihakiki huduma za kampuni zilizotangazwa. Wateja wanashauriwa kuthibitisha wenyewe.',
  },
};

export default function NewListingPage() {
  const { status } = useSession();
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [categories, setCategories] = useState<string[]>([]);
  const [form, setForm] = useState({
    name: '',
    category: '',
    description: '',
    phone: '',
    location: '',
    website: '',
    bannerUrl: '',
  });
  const [bannerPreview, setBannerPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    fetch('/api/listings?categories=1')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d)) setCategories(d);
      })
      .catch(() => {});
  }, []);

  async function handleBannerChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError(x.imageTooBig);
      return;
    }

    setError('');
    setBannerPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const compressed = await compressImage(file);
      const blob = await upload(compressed.name, compressed, {
        access: 'public',
        handleUploadUrl: '/api/upload',
      });
      setForm((f) => ({ ...f, bannerUrl: blob.url }));
    } catch {
      setError(x.uploadFailed);
      setBannerPreview('');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) {
      setError(x.needName);
      return;
    }
    if (!form.category) {
      setError(x.needCategory);
      return;
    }
    if (form.description.trim().length < 10) {
      setError(x.needDescription);
      return;
    }
    if (!form.phone.trim()) {
      setError(x.needPhone);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const text = await res.text();
      let data: any = {};
      try {
        data = JSON.parse(text);
      } catch {
        data = {};
      }
      if (!res.ok) {
        setError(data.error || x.sendFailed);
      } else {
        setDone(true);
      }
    } catch {
      setError(x.networkFailed);
    }
    setSubmitting(false);
  }

  if (status === 'loading') {
    return <div className="max-w-md mx-auto px-4 py-16 text-night/50">…</div>;
  }

  if (status === 'unauthenticated') {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold mb-2">{x.title}</h1>
        <p className="text-night/60 text-sm mb-6">{x.loginIntro}</p>
        <div className="flex gap-3 justify-center">
          <Link href="/login?callbackUrl=/services/new&return=/services/new" className="btn btn-primary">
            {x.login}
          </Link>
          <Link href="/register" className="btn btn-outline">
            {x.register}
          </Link>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">✅</div>
        <h1 className="font-display text-2xl font-bold mb-2">{x.doneTitle}</h1>
        <p className="text-night/60 text-sm mb-6">{x.doneBody}</p>
        <Link href="/" className="btn btn-primary">
          {x.backToSoko}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8 pb-24">
      <h1 className="font-display text-2xl font-bold text-night mb-1">{x.title}</h1>
      <p className="text-night/60 text-sm mb-6">{x.formIntro}</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="text-sm bg-clay-50 text-clay-600 px-3 py-2 rounded-card">{error}</div>
        )}

        {/* Banner */}
        <div>
          <label className="label text-night font-semibold">{x.bannerLabel}</label>
          <p className="text-xs text-night/50 mb-3">{x.bannerHelp}</p>
          <label
            htmlFor="banner-photo"
            className="relative flex w-full h-40 items-center justify-center rounded-2xl border-2 border-dashed border-night/15 bg-white overflow-hidden cursor-pointer hover:border-market-400 transition"
          >
            {bannerPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={bannerPreview} alt="Banner" className="w-full h-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-1 text-market-500">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span className="text-xs font-medium">{x.addImage}</span>
              </span>
            )}
            {uploading && (
              <div className="absolute inset-0 bg-night/40 flex items-center justify-center text-white text-xs font-semibold">
                {x.uploading}
              </div>
            )}
            <input
              id="banner-photo"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleBannerChange}
              disabled={uploading}
            />
          </label>
        </div>

        {/* Name */}
        <div>
          <label className="label text-night font-semibold">{x.companyName}</label>
          <input
            className="input rounded-xl"
            value={form.name}
            maxLength={80}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        {/* Category */}
        <div>
          <label className="label text-night font-semibold">{x.serviceType}</label>
          <select
            className="input rounded-xl"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="">{x.choose}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="label text-night font-semibold">{x.shortDesc}</label>
          <textarea
            className="input rounded-xl"
            rows={4}
            value={form.description}
            maxLength={MAX_DESC}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder={x.descPlaceholder}
          />
          <p className="text-xs text-night/40 mt-1 text-right">
            {form.description.length} / {MAX_DESC}
          </p>
        </div>

        {/* Phone */}
        <div>
          <label className="label text-night font-semibold">{x.whatsapp}</label>
          <input
            type="tel"
            className="input rounded-xl"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="0712345678"
          />
        </div>

        {/* Optional details */}
        <details className="rounded-xl border border-night/10 bg-white px-4 py-3">
          <summary className="text-sm font-semibold text-night cursor-pointer">{x.moreDetails}</summary>
          <div className="space-y-4 mt-4">
            <div>
              <label className="label text-night font-semibold">{x.area}</label>
              <input
                className="input rounded-xl"
                value={form.location}
                maxLength={80}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder={x.areaPlaceholder}
              />
            </div>
            <div>
              <label className="label text-night font-semibold">{x.websiteLabel}</label>
              <input
                className="input rounded-xl"
                value={form.website}
                maxLength={200}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder={x.websitePlaceholder}
              />
            </div>
          </div>
        </details>

        <button
          className="w-full bg-market-500 hover:bg-market-600 text-white font-semibold rounded-xl py-3.5 transition disabled:opacity-60"
          disabled={submitting || uploading}
        >
          {submitting ? x.sending : uploading ? x.imageUploading : x.submit}
        </button>

        <p className="text-xs text-night/40 text-center">{x.disclaimer}</p>
      </form>
    </div>
  );
}