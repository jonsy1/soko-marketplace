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
  },
};

export default function ContactPage() {
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Hapa unaweza kuongeza logic ya kutuma email
    setIsSubmitted(true);
    setFormData({ name: '', email: '', message: '' });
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
              <div>
                <label className="label">{x.yourName}</label>
                <input
                  type="text"
                  required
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
                  className="input resize-none"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary w-full">
                {x.send}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}