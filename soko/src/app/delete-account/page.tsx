'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    title: 'Delete your Soko account',
    intro: 'You can ask us to delete your Soko account and the personal data linked to it.',
    deletedTitle: 'What we delete',
    deleted: 'Your name, email, phone number, password and account profile. If you are a seller, your shop and products are removed from Soko.',
    keptTitle: 'What we may keep',
    kept: 'Order and payment records may be kept where needed for accounting, disputes or legal duties.',
    time: 'We handle requests within 30 days. Open orders, wallet balances and commissions are settled first.',
    button: 'Request account deletion',
    confirm: 'Send a request to delete your account?',
    sending: 'Sending…',
    sent: 'Your request has been sent. We will contact you.',
    error: 'Could not send your request. Please use the contact page.',
    login: 'Log in to send a request',
    noLogin: "Can't log in? Contact us from the email on your account.",
    contact: 'Contact us',
  },
  sw: {
    title: 'Futa akaunti yako ya Soko',
    intro: 'Unaweza kutuomba tufute akaunti yako ya Soko na taarifa binafsi zilizounganishwa nayo.',
    deletedTitle: 'Tunachofuta',
    deleted: 'Jina, barua pepe, namba ya simu, nenosiri na wasifu wa akaunti. Kama wewe ni muuzaji, duka na bidhaa zako zinaondolewa Soko.',
    keptTitle: 'Tunachoweza kuhifadhi',
    kept: 'Rekodi za oda na malipo zinaweza kuhifadhiwa pale zinapohitajika kwa hesabu, migogoro au matakwa ya sheria.',
    time: 'Tunashughulikia maombi ndani ya siku 30. Oda zilizo wazi, salio na kamisheni vinamalizwa kwanza.',
    button: 'Omba kufuta akaunti',
    confirm: 'Utume ombi la kufuta akaunti yako?',
    sending: 'Inatuma…',
    sent: 'Ombi lako limetumwa. Tutawasiliana nawe.',
    error: 'Imeshindwa kutuma ombi. Tafadhali tumia ukurasa wa Wasiliana nasi.',
    login: 'Ingia ili utume ombi',
    noLogin: 'Huwezi kuingia? Wasiliana nasi kwa barua pepe ya akaunti yako.',
    contact: 'Wasiliana nasi',
  },
};

export default function DeleteAccountPage() {
  const { status } = useSession();
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  async function send() {
    if (!window.confirm(x.confirm)) return;
    setState('sending');
    try {
      const res = await fetch('/api/account/delete-request', { method: 'POST' });
      setState(res.ok ? 'sent' : 'error');
    } catch {
      setState('error');
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-10 pb-24">
      <h1 className="font-display text-2xl font-bold mb-2">{x.title}</h1>
      <p className="text-sm text-night/70 mb-6">{x.intro}</p>

      <div className="card p-5 space-y-4 text-sm text-night/70">
        <div>
          <h2 className="font-semibold text-night mb-1">{x.deletedTitle}</h2>
          <p>{x.deleted}</p>
        </div>
        <div>
          <h2 className="font-semibold text-night mb-1">{x.keptTitle}</h2>
          <p>{x.kept}</p>
        </div>
        <p>{x.time}</p>
      </div>

      <div className="mt-6">
        {status === 'authenticated' && state !== 'sent' && (
          <button onClick={send} disabled={state === 'sending'} className="btn btn-outline w-full !text-clay !border-clay/30 disabled:opacity-60">
            {state === 'sending' ? x.sending : x.button}
          </button>
        )}
        {status === 'unauthenticated' && (
          <Link href="/login?callbackUrl=/delete-account&return=/delete-account" className="btn btn-primary w-full text-center">
            {x.login}
          </Link>
        )}
        {state === 'sent' && <p className="text-sm text-teal-600">{x.sent}</p>}
        {state === 'error' && <p className="text-sm text-red-600 mt-2">{x.error}</p>}
      </div>

      <p className="text-xs text-night/50 mt-6">
        {x.noLogin}{' '}
        <Link href="/contact" className="text-market-500 font-semibold">
          {x.contact}
        </Link>
      </p>
    </div>
  );
}