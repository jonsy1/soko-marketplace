'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    title: 'Contact Us',
    intro: 'Have questions, feedback, or partnership ideas? We would love to hear from you.',
    email: 'Email',
    location: 'Location',
    locationValue: 'Tanzania',
    responseTime: 'Response Time',
    responseValue: 'We typically respond within 24 hours',
    back: '← Back to Home',
    sentTitle: 'Message Sent!',
    sentBody: 'We will get back to you within 24 hours.',
    sendAnother: 'Send another message →',
    yourName: 'Your Name',
    yourEmail: 'Your Email',
    message: 'Message',
    send: 'Send Message',
    sending: 'Sending…',
    failed: 'Could not send your message. Please try again.',
    network: 'Could not send your message. Check your connection and try again.',
  },
  sw: {
    title: 'Wasiliana Nasi',
    intro: 'Una maswali, maoni, au mawazo ya ushirikiano? Tungependa kusikia kutoka kwako.',
    email: 'Barua pepe',
    location: 'Mahali',
    locationValue: 'Tanzania',
    responseTime: 'Muda wa Kujibu',
    responseValue: 'Kwa kawaida tunajibu ndani ya saa 24',
    back: '← Rudi Mwanzo',
    sentTitle: 'Ujumbe Umetumwa!',
    sentBody: 'Tutakujibu ndani ya saa 24.',
    sendAnother: 'Tuma ujumbe mwingine →',
    yourName: 'Jina Lako',
    yourEmail: 'Barua Pepe Yako',
    message: 'Ujumbe',
    send: 'Tuma Ujumbe',
    sending: 'Inatuma…',
    failed: 'Ujumbe haukutumwa. Tafadhali jaribu tena.',
    network: 'Ujumbe haukutumwa. Angalia mtandao wako na ujaribu tena.',
  },
};

export default function ContactPage() {
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [formData, setFormData] = useState({ name: '', email: '', message: '', website: '' });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setIsSubmitted(true);
        setFormData({ name: '', email: '', message: '', website: '' });
      } else {
        setError(data.error || x.failed);
      }
    } catch {
      setError(x.network);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-night mb-6">{x.title}</h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Contact Info */}
        <div>
          <p className="text-night/80 mb-6">{x.intro}</p>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-night">{x.email}</h3>
              <p className="text-night/70">support@sokotz.com</p>
            </div>
            <div>
              <h3 className="font-semibold text-night">{x.location}</h3>
              <p className="text-night/70">{x.locationValue}</p>
            </div>
            <div>
              <h3 className="font-semibold text-night">{x.responseTime}</h3>
              <p className="text-night/70">{x.responseValue}</p>
            </div>
          </div>

          <Link href="/" className="inline-block mt-6 text-market-500 hover:text-market-600 transition">
            {x.back}
          </Link>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-card border border-night/10 p-6 shadow-sm">
          {isSubmitted ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">✅</div>
              <h3 className="text-xl font-semibold text-night">{x.sentTitle}</h3>
              <p className="text-night/60 mt-2">{x.sentBody}</p>
              <button
                onClick={() => setIsSubmitted(false)}
                className="mt-4 text-market-500 hover:text-market-600 transition"
              >
                {x.sendAnother}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="text-sm bg-red-50 text-red-600 px-3 py-2 rounded-card">❌ {error}</div>
              )}
              <div>
                <label className="label">{x.yourName}</label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  className="input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <label className="label">{x.yourEmail}</label>
                <input
                  type="email"
                  required
                  maxLength={120}
                  className="input"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div>
                <label className="label">{x.message}</label>
                <textarea
                  required
                  rows={4}
                  maxLength={2000}
                  className="input resize-none"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>
              {/* Hidden anti-bot field: people never see or fill this */}
              <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true">
                <label>
                  Website
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  />
                </label>
              </div>
              <button type="submit" disabled={sending} className="btn btn-primary w-full disabled:opacity-60">
                {sending ? x.sending : x.send}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}