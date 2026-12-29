'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { upload } from '@vercel/blob/client';
import { compressImage } from '@/lib/compressImage';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    loading: 'Loading…',
    title: 'Edit product',
    name: 'Product name',
    description: 'Description',
    price: 'Price (TZS)',
    cost: 'Purchase cost (optional)',
    costPlaceholder: 'What you paid per unit',
    discount: 'Discount % (optional)',
    discountPlaceholder: 'e.g. 20 for 20% off',
    discountHelp: 'Leave empty for no discount. Buyers will be charged the discounted price.',
    buyersPay: 'Buyers will pay',
    commission: 'Affiliate commission % (optional)',
    commissionPlaceholder: '3 to 10, or leave empty',
    commissionHelp: 'Affiliates share your product and earn when a sale is delivered. Leave empty if you do not want affiliates to promote this product. You can change or remove it at any time.',
    example: (sample: string, total: string, aff: string, soko: string) =>
      `Example: on TZS ${sample} sold, the commission is TZS ${total} (the affiliate gets TZS ${aff} and Soko keeps TZS ${soko}).`,
    quantity: 'Quantity available',
    category: 'Category',
    noCategory: 'No category',
    photo: 'Product photo (up to 10MB)',
    preview: 'Preview',
    uploading: 'Uploading…',
    removePhoto: 'Remove photo',
    saving: 'Saving…',
    uploadingPhoto: 'Uploading photo…',
    save: 'Save changes',
    tooLarge: 'Image is too large. Please choose one under 10MB.',
    uploadFailed: 'Could not upload image. Please try again.',
    commissionError: 'Affiliate commission must be a whole number from 3 to 10, or empty for none.',
    saveFailed: 'Could not save changes.',
  },
  sw: {
    loading: 'Inapakia…',
    title: 'Hariri bidhaa',
    name: 'Jina la bidhaa',
    description: 'Maelezo',
    price: 'Bei (TZS)',
    cost: 'Bei ya kununulia (si lazima)',
    costPlaceholder: 'Ulicholipa kwa kimoja',
    discount: 'Punguzo % (si lazima)',
    discountPlaceholder: 'mfano 20 kwa punguzo la 20%',
    discountHelp: 'Acha wazi kama hakuna punguzo. Wanunuzi watalipa bei iliyopunguzwa.',
    buyersPay: 'Wanunuzi watalipa',
    commission: 'Kamisheni ya Affiliate % (si lazima)',
    commissionPlaceholder: '3 hadi 10, au acha wazi',
    commissionHelp: 'Affiliate wanashiriki bidhaa yako na kupata kamisheni mauzo yakiwasilishwa. Acha wazi kama hutaki waitangaze. Unaweza kubadilisha au kuondoa wakati wowote.',
    example: (sample: string, total: string, aff: string, soko: string) =>
      `Mfano: kwa mauzo ya TZS ${sample}, kamisheni ni TZS ${total} (affiliate anapata TZS ${aff} na Soko inabaki na TZS ${soko}).`,
    quantity: 'Idadi iliyopo',
    category: 'Kategoria',
    noCategory: 'Hakuna kategoria',
    photo: 'Picha ya bidhaa (hadi 10MB)',
    preview: 'Hakikisho la picha',
    uploading: 'Inapakia…',
    removePhoto: 'Ondoa picha',
    saving: 'Inahifadhi…',
    uploadingPhoto: 'Picha inapakia…',
    save: 'Hifadhi mabadiliko',
    tooLarge: 'Picha ni kubwa mno. Chagua iliyo chini ya 10MB.',
    uploadFailed: 'Imeshindwa kupakia picha. Tafadhali jaribu tena.',
    commissionError: 'Kamisheni ya affiliate iwe namba kamili kati ya 3 na 10, au iachwe wazi.',
    saveFailed: 'Imeshindwa kuhifadhi mabadiliko.',
  },
};

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState<any>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then(setCategories);
    fetch(`/api/products/${id}`)
      .then((r) => r.json())
      .then((p) => {
        setForm({
          name: p.name,
          description: p.description || '',
          price: p.price,
          costPrice: p.costPrice ?? '',
          quantity: p.quantity,
          imageUrl: p.imageUrl || '',
          categoryId: p.categoryId || '',
          discountPercent: p.discountPercent ?? '',
          commissionPercent: p.commissionPercent ?? '',
        });
        setImagePreview(p.imageUrl || '');
      });
  }, [id]);

  function removeImage() {
    setForm((f: any) => ({ ...f, imageUrl: '' }));
    setImagePreview('');
  }

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError(x.tooLarge);
      return;
    }

    setError('');
    setImagePreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const compressed = await compressImage(file);
      const blob = await upload(compressed.name, compressed, {
        access: 'public',
        handleUploadUrl: '/api/upload',
      });
      setForm((f: any) => ({ ...f, imageUrl: blob.url }));
    } catch {
      setError(x.uploadFailed);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const c = form.commissionPercent;
    if (c !== '' && c !== null && Number(c) !== 0) {
      const n = Number(c);
      if (!Number.isInteger(n) || n < 3 || n > 10) {
        setError(x.commissionError);
        return;
      }
    }

    setLoading(true);
    const res = await fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || x.saveFailed);
      return;
    }
    router.push('/dashboard/business/products');
    router.refresh();
  }

  if (!form) return <div className="max-w-lg mx-auto px-4 py-10 text-night/50">{x.loading}</div>;

  const discountedPreview =
    form.discountPercent && Number(form.discountPercent) > 0
      ? Math.round(Number(form.price) * (1 - Number(form.discountPercent) / 100))
      : null;

  const commissionNum = Number(form.commissionPercent);
  const commissionValid =
    form.commissionPercent !== '' && Number.isInteger(commissionNum) && commissionNum >= 3 && commissionNum <= 10;
  const sample = 100000;
  const sampleTotal = Math.round((sample * commissionNum) / 100);
  const sampleAffiliate = Math.round(sampleTotal * 0.7);
  const sampleSoko = sampleTotal - sampleAffiliate;

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <h1 className="font-display text-2xl font-bold mb-6">{x.title}</h1>
      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        {error && <div className="text-sm bg-clay-50 text-clay-600 px-3 py-2 rounded-card">{error}</div>}
        <div>
          <label className="label">{x.name}</label>
          <input
            className="input"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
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
        <div className="grid grid-cols-2 gap-4 items-end">
          <div>
            <label className="label">{x.price}</label>
            <input
              type="number"
              min={0}
              className="input"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </div>
          <div>
            <label className="label">{x.cost}</label>
            <input
              type="number"
              min={0}
              className="input"
              value={form.costPrice}
              onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
              placeholder={x.costPlaceholder}
            />
          </div>
        </div>

        {/* Discount - seller controlled */}
        <div className="bg-market-50 rounded-xl p-4">
          <label className="label">{x.discount}</label>
          <input
            type="number"
            min={0}
            max={90}
            className="input"
            value={form.discountPercent}
            onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
            placeholder={x.discountPlaceholder}
          />
          <p className="text-xs text-night/50 mt-1.5">{x.discountHelp}</p>
          {discountedPreview !== null && (
            <p className="text-sm mt-2">
              {x.buyersPay}{' '}
              <span className="font-bold text-clay-500">TZS {discountedPreview.toLocaleString()}</span>{' '}
              <span className="line-through text-night/40">TZS {Number(form.price).toLocaleString()}</span>
            </p>
          )}
        </div>

        {/* Affiliate commission - seller controlled */}
        <div className="bg-market-50 rounded-xl p-4">
          <label className="label">{x.commission}</label>
          <input
            type="number"
            min={0}
            max={10}
            step={1}
            className="input"
            value={form.commissionPercent}
            onChange={(e) => setForm({ ...form, commissionPercent: e.target.value })}
            placeholder={x.commissionPlaceholder}
          />
          <p className="text-xs text-night/50 mt-1.5">{x.commissionHelp}</p>
          {commissionValid && (
            <p className="text-xs text-night/70 mt-2">
              {x.example(
                sample.toLocaleString(),
                sampleTotal.toLocaleString(),
                sampleAffiliate.toLocaleString(),
                sampleSoko.toLocaleString()
              )}
            </p>
          )}
        </div>

        <div>
          <label className="label">{x.quantity}</label>
          <input
            type="number"
            min={0}
            className="input"
            required
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
        </div>
        <div>
          <label className="label">{x.category}</label>
          <select
            className="input"
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
          >
            <option value="">{x.noCategory}</option>
            {categories.map((c) =>
              c.children.length > 0 ? (
                <optgroup key={c.id} label={c.name}>
                  {c.children.map((sub: any) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </optgroup>
              ) : (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              )
            )}
          </select>
        </div>
        <div>
          <label className="label">{x.photo}</label>
          <input type="file" accept="image/*" className="input" onChange={handleImageChange} disabled={uploading} />
          {imagePreview && (
            <div>
              <div className="relative mt-3 inline-block">
                <img
                  src={imagePreview}
                  alt={x.preview}
                  className="rounded-card border border-night/10 max-h-48 object-cover"
                />
                {uploading && (
                  <div className="absolute inset-0 bg-night/40 rounded-card flex items-center justify-center text-white text-xs font-semibold">
                    {x.uploading}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={removeImage}
                className="btn btn-outline !text-clay-600 !border-clay-500/30 text-xs mt-2 block"
              >
                {x.removePhoto}
              </button>
            </div>
          )}
        </div>
        <button className="btn btn-primary w-full" disabled={loading || uploading}>
          {loading ? x.saving : uploading ? x.uploadingPhoto : x.save}
        </button>
      </form>
    </div>
  );
}