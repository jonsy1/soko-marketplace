'use client';

import Link from 'next/link';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    title: 'About Soko Marketplace',
    tagline: 'One Search. Every Shop.',
    intro:
      'Soko Marketplace is a digital marketplace connecting businesses with customers across Tanzania. We believe that every shop, whether in Dar es Salaam, Arusha, Mwanza, or any corner of Tanzania, deserves to be found.',
    missionTitle: 'Our Mission',
    mission:
      'To empower Tanzanian businesses by providing a simple, accessible platform where customers can find any product from any shop in one search.',
    offerTitle: 'What We Offer',
    offer: [
      ['For Businesses:', 'A digital storefront to showcase products, manage orders, and reach new customers'],
      ['For Customers:', 'A single search to find products from multiple businesses, compare prices, and shop directly'],
      ['For Tanzania:', 'A platform that supports local businesses and strengthens the digital economy'],
    ],
    valuesTitle: 'Our Values',
    values: [
      ['Trust:', 'We prioritize security and transparency in every transaction'],
      ['Innovation:', 'We continuously improve our platform to serve you better'],
      ['Community:', 'We believe in the power of local businesses to drive economic growth'],
    ],
    contactTitle: 'Contact Us',
    contactIntro: 'Have questions or want to partner with us? Reach out:',
    emailLabel: 'Email:',
    back: '← Back to Home',
  },
  sw: {
    title: 'Kuhusu Soko Marketplace',
    tagline: 'Utafutaji Mmoja. Kila Duka.',
    intro:
      'Soko Marketplace ni soko la kidijitali linalounganisha biashara na wateja kote Tanzania. Tunaamini kila duka, liwe Dar es Salaam, Arusha, Mwanza, au kona yoyote ya Tanzania, linastahili kupatikana.',
    missionTitle: 'Dhamira Yetu',
    mission:
      'Kuwawezesha wafanyabiashara wa Tanzania kwa kutoa jukwaa rahisi na linalofikika, ambapo wateja wanaweza kupata bidhaa yoyote kutoka duka lolote kwa utafutaji mmoja.',
    offerTitle: 'Tunachotoa',
    offer: [
      ['Kwa Biashara:', 'Duka la kidijitali la kuonyesha bidhaa, kusimamia oda na kufikia wateja wapya'],
      ['Kwa Wateja:', 'Utafutaji mmoja wa kupata bidhaa kutoka biashara nyingi, kulinganisha bei na kununua moja kwa moja'],
      ['Kwa Tanzania:', 'Jukwaa linalosaidia biashara za ndani na kuimarisha uchumi wa kidijitali'],
    ],
    valuesTitle: 'Maadili Yetu',
    values: [
      ['Uaminifu:', 'Tunaweka kipaumbele usalama na uwazi katika kila muamala'],
      ['Ubunifu:', 'Tunaendelea kuboresha jukwaa letu ili kukuhudumia vizuri zaidi'],
      ['Jamii:', 'Tunaamini nguvu ya biashara za ndani katika kuchochea ukuaji wa uchumi'],
    ],
    contactTitle: 'Wasiliana Nasi',
    contactIntro: 'Una maswali au unataka kushirikiana nasi? Wasiliana nasi:',
    emailLabel: 'Barua pepe:',
    back: '← Rudi Mwanzo',
  },
};

export default function AboutContent() {
  const { lang } = useTranslation();
  const x = TEXT[lang];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-night mb-6">{x.title}</h1>

      <div className="prose prose-night max-w-none">
        <p className="text-night/80 text-lg">
          <strong>{x.tagline}</strong>
        </p>

        <p className="text-night/80">{x.intro}</p>

        <h2 className="text-xl font-semibold text-night mt-6 mb-3">{x.missionTitle}</h2>
        <p className="text-night/80">{x.mission}</p>

        <h2 className="text-xl font-semibold text-night mt-6 mb-3">{x.offerTitle}</h2>
        <ul className="list-disc pl-6 text-night/80">
          {x.offer.map(([label, text]) => (
            <li key={label}>
              <strong>{label}</strong> {text}
            </li>
          ))}
        </ul>

        <h2 className="text-xl font-semibold text-night mt-6 mb-3">{x.valuesTitle}</h2>
        <ul className="list-disc pl-6 text-night/80">
          {x.values.map(([label, text]) => (
            <li key={label}>
              <strong>{label}</strong> {text}
            </li>
          ))}
        </ul>

        <h2 className="text-xl font-semibold text-night mt-6 mb-3">{x.contactTitle}</h2>
        <p className="text-night/80">{x.contactIntro}</p>
        <p className="text-night/80 mt-2">
          <strong>{x.emailLabel}</strong> support@sokotz.com
        </p>

        <div className="mt-8 pt-6 border-t border-night/10">
          <Link href="/" className="text-market-500 hover:text-market-600 transition">
            {x.back}
          </Link>
        </div>
      </div>
    </div>
  );
}