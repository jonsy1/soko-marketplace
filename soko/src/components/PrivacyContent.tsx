'use client';

import Link from 'next/link';
import { useTranslation } from '@/components/LanguageProvider';

type Block = { p: string } | { ul: string[] };
type Section = { h: string; blocks: Block[] };

// Text inside **double asterisks** is shown in bold.
function inline(text: string) {
  return text.split('**').map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>
  );
}

const TEXT = {
  en: {
    title: 'Privacy Policy',
    updated: 'Last updated: December 2026',
    intro:
      'At **Soko Marketplace** ("Soko", "we", "us"), we are committed to protecting your privacy. This Privacy Policy explains what information we collect on our website and Android app, how we use it, and your rights, in line with Tanzania\'s Personal Data Protection Act, 2022 (PDPA).',
    sections: [
      {
        h: '1. Information We Collect',
        blocks: [
          {
            ul: [
              '**Account information:** name, email address, phone number, and password (encrypted).',
              '**Business information (Sellers):** business name, description, phone number, shop location/address, and logo/photos.',
              '**Company listings:** if you advertise a company or service, the company name, category, description, WhatsApp phone number, optional location, website or social media link, and banner image.',
              "**Location data:** if you grant permission, your device's GPS coordinates, used to show nearby shops and estimated distance. You can decline this without losing access to the rest of Soko.",
              '**Content you provide:** product listings and photos, reviews and ratings, and messages sent through the platform.',
              '**Wishlist:** the products you save, and the price at the time you saved them, so we can tell you when a price drops.',
              '**Google account information:** if you sign in with Google, we receive your name, email address, and profile photo from Google.',
              '**Order history:** items ordered, quantities, delivery option, notes, and order status.',
              '**Affiliate information:** your affiliate code, commissions, payout requests, the mobile money number you give for payment, and payment references.',
              '**Affiliate link visits:** when someone opens an affiliate link, we record the time of the visit and which affiliate it belongs to. The visit record does not contain the name or contact details of the visitor.',
              '**Seller wallet:** the balance, top-ups and commission charges of a shop.',
              '**Promotion records:** which products or listings were promoted (Boost, Featured, or a company listing) and for how long.',
              '**Technical data:** login session cookies (to keep you signed in), saved app files for faster loading, an affiliate code kept in your browser for 30 days if you arrive through an affiliate link, and, if enabled, push notification subscription details.',
            ],
          },
        ],
      },
      {
        h: '2. How We Use Your Information',
        blocks: [
          {
            ul: [
              'To provide, operate, and improve the Soko platform',
              'To process and display orders between Buyers and Sellers',
              "To show nearby shops and calculate distance (only if you've shared your location)",
              'To send order updates by email and, if enabled, push notifications',
              'To email you when the price of a product on your wishlist drops',
              'To calculate affiliate commissions, charge seller wallets, and pay affiliates',
              'To review company listings, and to email you when a listing you submitted is approved or rejected',
              'To send important messages to Sellers about their shop, products, or promotions',
              'To display reviews and ratings publicly, as described below',
              'To protect against fraud, abuse, and unauthorized access',
            ],
          },
        ],
      },
      {
        h: "3. What's Public on Soko",
        blocks: [
          {
            p: "To function as a marketplace, some information is visible to anyone browsing Soko, including: a Seller's business name, shop location, phone number/WhatsApp (shown to buyers who choose to contact the seller), product listings, and any reviews or ratings left by customers.",
          },
          {
            p: '**Company listings are public.** While an approved listing is active, anyone can see its name, category, description, banner, location, website, and the WhatsApp number you provided. Only submit contact details you are happy to share publicly. When a listing ends or is removed, it stops appearing on Soko. Please keep this in mind before entering business contact details or writing a review.',
          },
        ],
      },
      {
        h: '4. Information Sharing',
        blocks: [
          { p: 'We do not sell your personal information. We share information only with:' },
          {
            ul: [
              'Service providers who help us run Soko: Vercel (hosting and image storage), Neon (database), and Resend (sending emails)',
              'Google, for Google Sign-In authentication',
              'Map providers (Mapbox and OpenStreetMap). To draw a map, your browser requests map images from them, so they receive the map area you are viewing and your IP address. They do not receive your Soko account details',
              'Law enforcement, when required by Tanzanian law',
              'Other users, only where necessary for the marketplace to function (e.g., a Seller sees the name and phone number of a customer who ordered from them)',
              'Affiliates see the amount, date and status of their commissions, not the details of the buyer',
            ],
          },
        ],
      },
      {
        h: '5. Payments',
        blocks: [
          {
            p: 'Soko does not process payments for orders. Buyers and Sellers agree on payment and delivery between themselves. Sellers pay us directly (for example by mobile money) for promotions, company listings and wallet top-ups, and we pay affiliates by mobile money. We keep records of these amounts and references. We never ask for your mobile money PIN.',
          },
        ],
      },
      {
        h: '6. International Data Storage',
        blocks: [
          {
            p: "Some of our hosting and database providers store data on servers located outside Tanzania. Where this happens, we take reasonable steps to protect your information in accordance with the PDPA's requirements for cross-border data transfer.",
          },
        ],
      },
      {
        h: '7. Data Security',
        blocks: [
          {
            p: 'We use industry-standard measures (such as password encryption) to protect your information against unauthorized access, alteration, disclosure, or destruction. No online service can guarantee absolute security.',
          },
        ],
      },
      {
        h: '8. Data Retention and Account Deletion',
        blocks: [
          {
            p: 'We retain your information for as long as your account is active, or as needed to provide our services, comply with our legal obligations, and resolve disputes.',
          },
          {
            p: 'You can ask us to delete your account on the **Delete your account** page (sokotz.com/delete-account) or through our contact page. We handle requests within 30 days. Open orders, wallet balances and commissions are settled first, and some order and payment records may be kept where needed.',
          },
        ],
      },
      {
        h: '9. Your Rights',
        blocks: [
          { p: 'Under the PDPA, you have the right to:' },
          {
            ul: [
              'Access, correct, or request deletion of your personal information, including a company listing you submitted',
              'Withdraw consent (for example, by revoking location access in your device settings, or by asking us to delete your account)',
              'Request a copy of your data',
              'Lodge a complaint with the Personal Data Protection Commission (PDPC) of Tanzania if you believe your data has been mishandled',
            ],
          },
        ],
      },
      {
        h: "10. Children's Privacy",
        blocks: [
          {
            p: 'Soko is intended for users aged 18 and above. We do not knowingly collect personal information from anyone under 18. If you believe a minor has provided us with personal information, please contact us so we can remove it.',
          },
        ],
      },
      {
        h: '11. Changes to This Policy',
        blocks: [
          {
            p: 'We may update this Privacy Policy from time to time. We will post the updated version here with a new "Last updated" date.',
          },
        ],
      },
    ] as Section[],
    contactTitle: '12. Contact Us',
    contactIntro:
      'If you have any questions about this Privacy Policy or wish to exercise your rights, please contact us:',
    name: 'Name:',
    location: 'Location:',
    locationValue: 'Tanzania',
    sendMessage: '📧 Send us a message →',
    deleteLink: 'Delete your account',
    back: '← Back to Home',
  },
  sw: {
    title: 'Sera ya Faragha',
    updated: 'Imesasishwa mwisho: Desemba 2026',
    intro:
      'Katika **Soko Marketplace** ("Soko", "sisi", "yetu"), tumejitolea kulinda faragha yako. Sera hii ya Faragha inaeleza tunakusanya taarifa gani kwenye tovuti na app yetu ya Android, tunazitumiaje, na haki zako, kulingana na Sheria ya Ulinzi wa Taarifa Binafsi ya Tanzania, 2022 (PDPA).',
    sections: [
      {
        h: '1. Taarifa Tunazokusanya',
        blocks: [
          {
            ul: [
              '**Taarifa za akaunti:** jina, barua pepe, namba ya simu, na nenosiri (lililofichwa kwa usimbaji).',
              '**Taarifa za biashara (Wauzaji):** jina la biashara, maelezo, namba ya simu, eneo/anwani ya duka, na nembo/picha.',
              '**Matangazo ya kampuni:** ukitangaza kampuni au huduma, jina la kampuni, kategoria, maelezo, namba ya simu ya WhatsApp, na hiari eneo, tovuti au kiungo cha mitandao ya kijamii, na picha ya banner.',
              '**Taarifa za eneo:** ukitoa ruhusa, viwianishi vya GPS vya kifaa chako, vinavyotumika kuonyesha maduka ya karibu na umbali unaokadiriwa. Unaweza kukataa hili bila kupoteza ufikiaji wa sehemu nyingine za Soko.',
              '**Maudhui unayotoa:** matangazo ya bidhaa na picha, maoni na ukadiriaji, na ujumbe unaotumwa kupitia jukwaa.',
              '**Orodha ya matamanio:** bidhaa unazohifadhi, na bei wakati ulipozihifadhi, ili tukujulishe bei ikishuka.',
              '**Taarifa za akaunti ya Google:** ukiingia kwa Google, tunapokea jina lako, barua pepe, na picha ya wasifu kutoka Google.',
              '**Historia ya oda:** bidhaa zilizoagizwa, idadi, njia ya kupokea, maelezo, na hali ya oda.',
              '**Taarifa za affiliate:** kodi yako ya affiliate, kamisheni, maombi ya malipo, namba ya pesa za simu unayotoa ili ulipwe, na kumbukumbu za malipo.',
              '**Mibofyo ya viungo vya affiliate:** mtu akifungua kiungo cha affiliate, tunarekodi muda na affiliate husika. Rekodi ya mbofyo haina jina wala mawasiliano ya mgeni.',
              '**Salio la muuzaji:** salio, nyongeza za salio na makato ya kamisheni ya duka.',
              '**Rekodi za matangazo:** bidhaa au matangazo yaliyotangazwa (Boost, Featured, au tangazo la kampuni) na kwa muda gani.',
              '**Taarifa za kiufundi:** vidakuzi vya kikao cha kuingia (kukuweka umeingia), faili za programu zilizohifadhiwa ili kupakia haraka, kodi ya affiliate inayokaa kwenye kivinjari chako kwa siku 30 ukifika kupitia kiungo cha affiliate, na, ikiwa imewezeshwa, taarifa za usajili wa arifa za simu (push).',
            ],
          },
        ],
      },
      {
        h: '2. Jinsi Tunavyotumia Taarifa Zako',
        blocks: [
          {
            ul: [
              'Kutoa, kuendesha na kuboresha jukwaa la Soko',
              'Kuchakata na kuonyesha oda kati ya Wanunuzi na Wauzaji',
              'Kuonyesha maduka ya karibu na kukokotoa umbali (tu ikiwa umeshiriki eneo lako)',
              'Kutuma taarifa za oda kwa barua pepe na, ikiwa imewezeshwa, arifa za simu (push)',
              'Kukutumia barua pepe bei ya bidhaa iliyo kwenye orodha yako ya matamanio ikishuka',
              'Kukokotoa kamisheni za affiliate, kukata salio la wauzaji na kulipa affiliate',
              'Kukagua matangazo ya kampuni, na kukutumia barua pepe tangazo ulilowasilisha likiidhinishwa au kukataliwa',
              'Kutuma ujumbe muhimu kwa Wauzaji kuhusu duka lao, bidhaa au matangazo',
              'Kuonyesha maoni na ukadiriaji hadharani, kama ilivyoelezwa hapa chini',
              'Kulinda dhidi ya udanganyifu, matumizi mabaya na ufikiaji usioidhinishwa',
            ],
          },
        ],
      },
      {
        h: '3. Nini Kinaonekana Hadharani kwenye Soko',
        blocks: [
          {
            p: 'Ili kufanya kazi kama soko, baadhi ya taarifa huonekana kwa yeyote anayetazama Soko, ikiwemo: jina la biashara la Muuzaji, eneo la duka, namba ya simu/WhatsApp (inayoonyeshwa kwa wanunuzi wanaochagua kuwasiliana na muuzaji), matangazo ya bidhaa, na maoni au ukadiriaji wowote ulioachwa na wateja.',
          },
          {
            p: '**Matangazo ya kampuni ni ya hadharani.** Tangazo lililoidhinishwa likiwa hai, yeyote anaweza kuona jina lake, kategoria, maelezo, banner, eneo, tovuti, na namba ya WhatsApp uliyotoa. Wasilisha tu taarifa za mawasiliano ambazo uko tayari kuzishiriki hadharani. Tangazo likiisha au likiondolewa, huacha kuonekana kwenye Soko. Tafadhali kumbuka hili kabla ya kuingiza taarifa za mawasiliano ya biashara au kuandika maoni.',
          },
        ],
      },
      {
        h: '4. Kushiriki Taarifa',
        blocks: [
          { p: 'Hatuuzi taarifa zako binafsi. Tunashiriki taarifa tu na:' },
          {
            ul: [
              'Watoa huduma wanaotusaidia kuendesha Soko: Vercel (hifadhi ya tovuti na picha), Neon (hifadhidata), na Resend (kutuma barua pepe)',
              'Google, kwa uthibitisho wa Google Sign-In',
              'Watoa huduma za ramani (Mapbox na OpenStreetMap). Ili kuchora ramani, kivinjari chako huomba picha za ramani kutoka kwao, kwa hiyo hupokea eneo la ramani unayotazama na anwani yako ya IP. Hawapokei taarifa za akaunti yako ya Soko',
              'Vyombo vya sheria, inapohitajika na sheria ya Tanzania',
              'Watumiaji wengine, tu pale inapohitajika ili soko lifanye kazi (kwa mfano, Muuzaji huona jina na namba ya simu ya mteja aliyeagiza kwake)',
              'Affiliate huona kiasi, tarehe na hali ya kamisheni zake, si taarifa za mnunuzi',
            ],
          },
        ],
      },
      {
        h: '5. Malipo',
        blocks: [
          {
            p: 'Soko haichakati malipo ya oda. Wanunuzi na Wauzaji hukubaliana malipo na usafirishaji wao wenyewe. Wauzaji hutulipa moja kwa moja (kwa mfano kwa pesa za simu) kwa matangazo, matangazo ya kampuni na kuongeza salio, nasi tunawalipa affiliate kwa pesa za simu. Tunatunza rekodi za viasi na kumbukumbu hizo. Hatuombi kamwe PIN yako ya pesa za simu.',
          },
        ],
      },
      {
        h: '6. Uhifadhi wa Data Nje ya Nchi',
        blocks: [
          {
            p: 'Baadhi ya watoa huduma wetu wa hifadhi na hifadhidata huhifadhi data kwenye seva zilizo nje ya Tanzania. Hili linapotokea, tunachukua hatua stahiki kulinda taarifa zako kulingana na masharti ya PDPA kuhusu uhamishaji wa data nje ya nchi.',
          },
        ],
      },
      {
        h: '7. Usalama wa Data',
        blocks: [
          {
            p: 'Tunatumia hatua za viwango vya sekta (kama usimbaji wa nenosiri) kulinda taarifa zako dhidi ya ufikiaji usioidhinishwa, kubadilishwa, kufichuliwa au kuharibiwa. Hakuna huduma ya mtandaoni inayoweza kuhakikisha usalama kamili.',
          },
        ],
      },
      {
        h: '8. Kuhifadhi Data na Kufuta Akaunti',
        blocks: [
          {
            p: 'Tunahifadhi taarifa zako maadamu akaunti yako iko hai, au inavyohitajika kutoa huduma zetu, kutimiza wajibu wetu wa kisheria, na kutatua migogoro.',
          },
          {
            p: 'Unaweza kutuomba tufute akaunti yako kwenye ukurasa wa **Futa akaunti yako** (sokotz.com/delete-account) au kupitia ukurasa wetu wa mawasiliano. Tunashughulikia maombi ndani ya siku 30. Oda zilizo wazi, salio na kamisheni vinamalizwa kwanza, na baadhi ya rekodi za oda na malipo zinaweza kuhifadhiwa pale zinapohitajika.',
          },
        ],
      },
      {
        h: '9. Haki Zako',
        blocks: [
          { p: 'Chini ya PDPA, una haki ya:' },
          {
            ul: [
              'Kupata, kusahihisha, au kuomba kufutwa kwa taarifa zako binafsi, ikiwemo tangazo la kampuni ulilowasilisha',
              'Kuondoa ridhaa (kwa mfano, kwa kuondoa ruhusa ya eneo kwenye mipangilio ya kifaa chako, au kwa kutuomba tufute akaunti yako)',
              'Kuomba nakala ya data yako',
              'Kuwasilisha malalamiko kwa Tume ya Ulinzi wa Taarifa Binafsi (PDPC) ya Tanzania ikiwa unaamini data yako imeshughulikiwa vibaya',
            ],
          },
        ],
      },
      {
        h: '10. Faragha ya Watoto',
        blocks: [
          {
            p: 'Soko imekusudiwa watumiaji wenye umri wa miaka 18 na zaidi. Hatukusanyi kwa makusudi taarifa binafsi kutoka kwa mtu yeyote aliye chini ya miaka 18. Ikiwa unaamini mtoto ametupatia taarifa binafsi, tafadhali wasiliana nasi ili tuziondoe.',
          },
        ],
      },
      {
        h: '11. Mabadiliko ya Sera Hii',
        blocks: [
          {
            p: 'Tunaweza kusasisha Sera hii ya Faragha mara kwa mara. Tutaweka toleo lililosasishwa hapa likiwa na tarehe mpya ya "Imesasishwa mwisho".',
          },
        ],
      },
    ] as Section[],
    contactTitle: '12. Wasiliana Nasi',
    contactIntro:
      'Ikiwa una maswali yoyote kuhusu Sera hii ya Faragha au unataka kutumia haki zako, tafadhali wasiliana nasi:',
    name: 'Jina:',
    location: 'Mahali:',
    locationValue: 'Tanzania',
    sendMessage: '📧 Tutumie ujumbe →',
    deleteLink: 'Futa akaunti yako',
    back: '← Rudi Mwanzo',
  },
};

export default function PrivacyContent() {
  const { lang } = useTranslation();
  const x = TEXT[lang];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-night mb-6">{x.title}</h1>
      <p className="text-night/60 text-sm mb-8">{x.updated}</p>

      <div className="prose prose-night max-w-none">
        <p className="text-night/80">{inline(x.intro)}</p>

        {x.sections.map((s) => (
          <div key={s.h}>
            <h2 className="text-xl font-semibold text-night mt-6 mb-3">{s.h}</h2>
            {s.blocks.map((b, i) =>
              'p' in b ? (
                <p key={i} className={i > 0 ? 'text-night/80 mt-3' : 'text-night/80'}>
                  {inline(b.p)}
                </p>
              ) : (
                <ul key={i} className="list-disc pl-6 text-night/80">
                  {b.ul.map((li, j) => (
                    <li key={j}>{inline(li)}</li>
                  ))}
                </ul>
              )
            )}
          </div>
        ))}

        <h2 className="text-xl font-semibold text-night mt-6 mb-3">{x.contactTitle}</h2>
        <p className="text-night/80">{x.contactIntro}</p>
        <div className="bg-night/5 rounded-card p-4 mt-3 space-y-1 text-night/80">
          <p><strong>{x.name}</strong> Soko Marketplace</p>
          <p><strong>{x.location}</strong> {x.locationValue}</p>
          <p className="mt-2">
            <Link href="/contact" className="text-market-500 hover:underline font-semibold">
              {x.sendMessage}
            </Link>
          </p>
          <p>
            <Link href="/delete-account" className="text-market-500 hover:underline">
              {x.deleteLink}
            </Link>
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-night/10">
          <Link href="/" className="text-market-500 hover:text-market-600 transition">
            {x.back}
          </Link>
        </div>
      </div>
    </div>
  );
}