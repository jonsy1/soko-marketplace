'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/components/LanguageProvider';
import { suggestFromLabels, type ScanSuggestion } from '@/lib/scanMap';

const TEXT = {
  en: {
    title: 'Soko Scan',
    intro: 'Take or choose a photo of a product, and we will suggest what to search for.',
    choose: 'Take or choose a photo',
    another: 'Try another photo',
    loadingModel: 'Getting ready (first time only, about 5 MB)...',
    analysing: 'Looking at your photo...',
    suggestions: 'Is it one of these?',
    noMatch: 'We could not tell what this is. Type a word to search instead.',
    manualPlaceholder: 'e.g. sofa, shoes, phone',
    search: 'Search',
    privacy: 'Your photo stays on your phone. It is not uploaded anywhere.',
    error: 'Something went wrong. Please try another photo.',
    beta: 'Beta: it works best on common items like shoes, phones, chairs and bags.',
    back: '← Back to Home',
  },
  sw: {
    title: 'Soko Scan',
    intro: 'Piga au chagua picha ya bidhaa, nasi tutakupendekezea cha kutafuta.',
    choose: 'Piga au chagua picha',
    another: 'Jaribu picha nyingine',
    loadingModel: 'Inajiandaa (mara ya kwanza tu, takriban MB 5)...',
    analysing: 'Inaangalia picha yako...',
    suggestions: 'Je, ni mojawapo ya hizi?',
    noMatch: 'Hatukuweza kutambua hiki ni nini. Andika neno la kutafuta badala yake.',
    manualPlaceholder: 'mf. sofa, viatu, simu',
    search: 'Tafuta',
    privacy: 'Picha yako inabaki kwenye simu yako. Haipakiwi popote.',
    error: 'Kuna tatizo. Tafadhali jaribu picha nyingine.',
    beta: 'Jaribio: inafanya kazi vizuri zaidi kwa vitu vya kawaida kama viatu, simu, viti na mikoba.',
    back: '← Rudi Mwanzo',
  },
};

type Phase = 'idle' | 'loading' | 'done' | 'error';

export default function ScanPage() {
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const modelRef = useRef<any>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [status, setStatus] = useState('');
  const [preview, setPreview] = useState('');
  const [suggestions, setSuggestions] = useState<ScanSuggestion[]>([]);
  const [manual, setManual] = useState('');

  function goSearch(term: string) {
    const t = term.trim();
    if (!t) return;
    router.push(`/?q=${encodeURIComponent(t)}`);
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (preview) URL.revokeObjectURL(preview);
    const url = URL.createObjectURL(file);
    setPreview(url);
    setSuggestions([]);
    setPhase('loading');

    try {
      if (!modelRef.current) {
        setStatus(x.loadingModel);
        const tf = await import('@tensorflow/tfjs');
        await tf.ready();
        const mobilenet = await import('@tensorflow-models/mobilenet');
        modelRef.current = await mobilenet.load();
      }

      setStatus(x.analysing);
      const img = new Image();
      img.src = url;
      await img.decode();

      const results = await modelRef.current.classify(img, 5);
      const labels: string[] = results.map((r: any) => r.className);
      setSuggestions(suggestFromLabels(labels));
      setPhase('done');
    } catch (err) {
      console.error('Scan failed:', err);
      setPhase('error');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-8 pb-24">
      <Link href="/" className="text-sm text-market-500 font-semibold">
        {x.back}
      </Link>
      <h1 className="font-display text-2xl font-bold text-night mt-3 mb-1">{x.title}</h1>
      <p className="text-night/60 text-sm mb-5">{x.intro}</p>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
        className="hidden"
        id="scan-input"
      />

      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="w-full h-64 object-cover rounded-2xl border border-night/10 mb-4" />
      )}

      <label
        htmlFor="scan-input"
        className={`block w-full text-center rounded-xl bg-market-500 hover:bg-market-600 text-white font-semibold py-3.5 cursor-pointer transition ${
          phase === 'loading' ? 'opacity-60 pointer-events-none' : ''
        }`}
      >
        {preview ? x.another : x.choose}
      </label>

      {phase === 'loading' && <p className="text-sm text-night/60 text-center mt-4">{status}</p>}

      {phase === 'error' && (
        <div className="mt-4 text-sm bg-red-50 text-red-600 px-3 py-2 rounded-xl">❌ {x.error}</div>
      )}

      {phase === 'done' && suggestions.length > 0 && (
        <div className="mt-6">
          <p className="font-semibold text-night text-sm mb-3">{x.suggestions}</p>
          <div className="grid gap-2">
            {suggestions.map((s) => (
              <button
                key={s.search}
                onClick={() => goSearch(s.search)}
                className="w-full text-left rounded-xl border border-night/15 hover:border-market-500 hover:bg-market-50 px-4 py-3 text-sm font-medium text-night transition"
              >
                🔍 {lang === 'sw' ? s.sw : s.en}
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'done' && suggestions.length === 0 && (
        <p className="mt-6 text-sm text-night/70">{x.noMatch}</p>
      )}

      {(phase === 'done' || phase === 'error') && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            goSearch(manual);
          }}
          className="mt-4 flex gap-2"
        >
          <input
            className="input flex-1"
            value={manual}
            placeholder={x.manualPlaceholder}
            onChange={(e) => setManual(e.target.value)}
          />
          <button type="submit" className="btn btn-outline">
            {x.search}
          </button>
        </form>
      )}

      <p className="text-xs text-night/40 text-center mt-8">{x.privacy}</p>
      <p className="text-xs text-night/40 text-center mt-1">{x.beta}</p>
    </div>
  );
}