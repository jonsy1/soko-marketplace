'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    title: 'Soko Affiliate',
    intro: 'Share products with friends and earn a commission when a sale is completed.',
    howTitle: 'How it works',
    how: [
      'Join and get your personal code and link.',
      'Share any Soko product link with your code added.',
      'When someone orders through your link and the order is delivered, you earn a commission.',
      'Cancelled orders earn no commission.',
    ],
    soon: 'Commission tracking and payouts are being built. Your code is saved now, so you are ready when they start.',
    join: 'Join the affiliate programme',
    joining: 'Joining…',
    yourCode: 'Your code',
    yourLink: 'Your link',
    copy: 'Copy link',
    copied: 'Copied!',
    blocked: 'Your affiliate account is blocked. Please contact us.',
    loginTitle: 'Log in to join',
    loginBody: 'Log in or create an account to get your affiliate code.',
    login: 'Log in',
    register: 'Create account',
    error: 'Something went wrong. Please try again.',
    loading: 'Loading…',
    tip: 'Tip: you can add ?ref=YOURCODE to the end of any Soko page link.',
    back: '← My Account',
  },
  sw: {
    title: 'Soko Affiliate',
    intro: 'Washirikishe marafiki bidhaa na upate kamisheni mauzo yanapokamilika.',
    howTitle: 'Inafanyaje kazi',
    how: [
      'Jiunge upate kodi na kiungo chako.',
      'Shiriki kiungo chochote cha bidhaa za Soko pamoja na kodi yako.',
      'Mtu akiagiza kupitia kiungo chako na oda ikawasilishwa, unapata kamisheni.',
      'Oda zilizoghairiwa hazina kamisheni.',
    ],
    soon: 'Ufuatiliaji wa kamisheni na malipo unajengwa. Kodi yako imehifadhiwa sasa, kwa hiyo utakuwa tayari yakianza.',
    join: 'Jiunge na mpango wa affiliate',
    joining: 'Inajiunga…',
    yourCode: 'Kodi yako',
    yourLink: 'Kiungo chako',
    copy: 'Nakili kiungo',
    copied: 'Imenakiliwa!',
    blocked: 'Akaunti yako ya affiliate imezuiwa. Tafadhali wasiliana nasi.',
    loginTitle: 'Ingia ili ujiunge',
    loginBody: 'Ingia au fungua akaunti ili upate kodi yako ya affiliate.',
    login: 'Ingia',
    register: 'Fungua akaunti',
    error: 'Kuna tatizo. Tafadhali jaribu tena.',
    loading: 'Inapakia…',
    tip: 'Kidokezo: unaweza kuongeza ?ref=KODIYAKO mwishoni mwa kiungo cha ukurasa wowote wa Soko.',
    back: '← Akaunti Yangu',
  },
};

type Aff = { code: string; status: 'ACTIVE' | 'BLOCKED' } | null;

export default function AffiliatePage() {
  const { status } = useSession();
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [affiliate, setAffiliate] = useState<Aff>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (status !== 'authenticated') {
      if (status === 'unauthenticated') setLoading(false);
      return;
    }
    fetch('/api/affiliate')
      .then((r) => r.json())
      .then((d) => setAffiliate(d.affiliate || null))
      .catch(() => setError(x.error))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function join() {
    setJoining(true);
    setError('');
    try {
      const res = await fetch('/api/affiliate', { method: 'POST' });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.affiliate) setAffiliate(d.affiliate);
      else setError(d.error || x.error);
    } catch {
      setError(x.error);
    } finally {
      setJoining(false);
    }
  }

  const link = affiliate ? `https://www.sokotz.com/?ref=${affiliate.code}` : '';

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  if (status === 'loading' || loading) {
    return <div className="max-w-md mx-auto px-4 py-16 text-night/50">{x.loading}</div>;
  }

  if (status === 'unauthenticated') {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold mb-2">{x.loginTitle}</h1>
        <p className="text-night/60 text-sm mb-6">{x.loginBody}</p>
        <div className="flex gap-3 justify-center">
          <Link href="/login?callbackUrl=/affiliate&return=/affiliate" className="btn btn-primary">
            {x.login}
          </Link>
          <Link href="/register" className="btn btn-outline">
            {x.register}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-10 pb-24">
      <Link href="/account" className="text-sm text-market-500 font-semibold">
        {x.back}
      </Link>
      <h1 className="font-display text-2xl font-bold mt-2 mb-1">{x.title}</h1>
      <p className="text-night/60 text-sm mb-6">{x.intro}</p>

      {error && <div className="mb-4 text-sm bg-red-50 text-red-600 px-3 py-2 rounded-xl">❌ {error}</div>}

      {!affiliate && (
        <button onClick={join} disabled={joining} className="btn btn-primary w-full disabled:opacity-60">
          {joining ? x.joining : x.join}
        </button>
      )}

      {affiliate && affiliate.status === 'BLOCKED' && (
        <div className="text-sm bg-red-50 text-red-600 px-3 py-2 rounded-xl">{x.blocked}</div>
      )}

      {affiliate && affiliate.status === 'ACTIVE' && (
        <div className="card p-5 space-y-4">
          <div>
            <p className="text-xs text-night/50 uppercase font-semibold mb-1">{x.yourCode}</p>
            <p className="font-display text-3xl font-bold tracking-widest text-night">{affiliate.code}</p>
          </div>
          <div>
            <p className="text-xs text-night/50 uppercase font-semibold mb-1">{x.yourLink}</p>
            <p className="text-sm text-night/80 break-all bg-market-50 rounded-xl px-3 py-2">{link}</p>
            <button onClick={copy} className="btn btn-outline w-full mt-2">
              {copied ? x.copied : x.copy}
            </button>
          </div>
          <p className="text-xs text-night/50">{x.tip}</p>
        </div>
      )}

      <div className="mt-8">
        <h2 className="font-semibold text-night mb-2">{x.howTitle}</h2>
        <ol className="list-decimal pl-5 space-y-1 text-sm text-night/70">
          {x.how.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ol>
        <p className="text-xs text-night/50 mt-4 bg-market-50 rounded-xl px-3 py-2">{x.soon}</p>
      </div>
    </div>
  );
}