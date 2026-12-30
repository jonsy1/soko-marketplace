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
    title: 'Terms of Service',
    updated: 'Last updated: December 2026',
    intro:
      'Welcome to **Soko Marketplace** ("Soko", "we", "us"). By creating an account or using our platform, you agree to be bound by these Terms of Service. If you do not agree, please do not use Soko.',
    sections: [
      {
        h: '1. Eligibility',
        blocks: [
          {
            p: 'You must be at least 18 years old to create an account or use Soko. By using Soko, you confirm that you meet this requirement.',
          },
        ],
      },
      {
        h: '2. What Soko Is',
        blocks: [
          {
            p: 'Soko is a marketplace platform that allows independent businesses ("Sellers") to list products and allows customers ("Buyers") to discover and order from them. **Soko does not own, manufacture, sell, ship, or take possession of any product listed on the platform.** Every listing, price, discount, and transaction is created and controlled by the Seller, not by Soko.',
          },
        ],
      },
      {
        h: '3. User Accounts',
        blocks: [
          {
            p: 'You are responsible for maintaining the confidentiality of your account credentials and for all activity under your account. Notify us immediately of any unauthorized use.',
          },
        ],
      },
      {
        h: '4. Buying and Selling',
        blocks: [
          {
            ul: [
              "Sellers are solely responsible for the accuracy of their product listings, pricing, and any discounts they choose to apply. Soko does not add or create discounts on a Seller's behalf.",
              'Buyers agree to pay the price shown at the time of ordering.',
              'Sellers agree to fulfill orders accurately and in a timely manner.',
              '**Payment happens directly between the Buyer and Seller** (for example, cash, mobile money, or another method agreed between the two parties). Soko does not process, hold, or guarantee any payment, and is not a party to the transaction.',
              'Delivery and pickup arrangements are agreed directly between the Buyer and Seller.',
            ],
          },
        ],
      },
      {
        h: '5. Paid Promotions (Boost and Featured)',
        blocks: [
          {
            ul: [
              'Sellers may pay Soko to promote a product for a set period. **Boost** shows a product near the top of the marketplace. **Featured** allows a product to appear on the homepage banner.',
              'Promotion spots are limited, and promoted products take turns. Soko does not guarantee that a promoted product will always be shown first, or to a specific number of people, or that it will result in sales.',
              'Payment for promotions is arranged directly with Soko. A promotion is activated by Soko after payment is confirmed, and runs for the agreed period.',
              'Payments for promotions are not refundable once the promotion has been activated, except where Soko decides otherwise at its discretion, for example if a promotion could not be delivered because of a fault on our side.',
              'Soko may remove a promotion, without refund, if the product or Seller violates these Terms.',
            ],
          },
        ],
      },
      {
        h: '6. Company Listings (Services)',
        blocks: [
          {
            ul: [
              'Any signed-in user may submit a company listing to advertise a business or service on the Soko Services page. A listing includes the company name, category, description, a WhatsApp phone number, and optionally a location, website or social media link, and a banner image.',
              'Every listing is reviewed by Soko before it appears. We may approve, reject, or remove a listing at any time, and we may ask for changes.',
              'Approved listings are shown publicly, including the phone number you provide, for the agreed period. When the period ends, the listing stops appearing unless it is renewed.',
              'The fee and the display period are agreed with Soko before a listing is approved. A listing is activated after payment is confirmed. Payments for listings are not refundable once the listing has been activated, except where Soko decides otherwise at its discretion.',
              "You are responsible for the accuracy of your listing and for holding any licence or permit your service requires. Listings must not be misleading, illegal, offensive, or infringe anyone's rights, including the rights in any image you upload.",
              '**Soko does not verify, endorse, or guarantee any company or service listed.** Any agreement or payment between a customer and a company is between them, and Soko is not a party to it. Customers should check a company for themselves before paying.',
              'Soko may remove a listing, without refund, if it or its owner violates these Terms.',
            ],
          },
        ],
      },
      {
        h: '7. Affiliate Programme',
        blocks: [
          {
            ul: [
              'Any signed-in user aged 18 or above may join, get a code and link, and share Soko products.',
              'A commission applies only to products where the Seller has set one (3 to 10 percent), when an order placed with the affiliate code is delivered. The affiliate receives 70 percent of the commission and Soko keeps 30 percent.',
              'A commission waits at least 7 days and becomes available only once the Seller wallet has enough balance. Cancelled orders earn nothing. No commission is paid on your own purchases or your own shop.',
              'Affiliates may request a payout when the available amount reaches TZS 10,000, with one waiting request at a time. Soko pays by mobile money. You are responsible for giving the correct number.',
              'Do not use spam, false claims, fake orders or self-referrals. Soko may block an affiliate and withhold commissions obtained by breaking these Terms.',
            ],
          },
        ],
      },
      {
        h: '8. Seller Wallet and Affiliate Commissions',
        blocks: [
          {
            ul: [
              'By setting a commission on a product, the Seller agrees that the full commission on qualifying delivered orders is charged to the shop wallet.',
              'Sellers add money to the wallet by paying Soko by mobile money. If the balance is too low, the commission stays pending and is charged later.',
              'A Seller may change or remove the commission on a product at any time. This does not cancel commissions already recorded.',
            ],
          },
        ],
      },
      {
        h: '9. Reviews and User Content',
        blocks: [
          {
            p: 'Ratings and reviews reflect the personal opinion of the customer who wrote them, not the views of Soko. We do not verify the accuracy of reviews. We may remove any content that violates these Terms, is abusive, or is reported as false, but we are not obligated to monitor all content and are not liable for user-submitted content.',
          },
        ],
      },
      {
        h: '10. Prohibited Activities',
        blocks: [
          {
            ul: [
              'Listing illegal, counterfeit, or prohibited items or services',
              'Fraudulent, misleading, or deceptive activity, including fake reviews and false company listings',
              'Harassing or abusing other users',
              'Misusing contact information (phone number, WhatsApp) obtained through the platform for purposes unrelated to a genuine order or enquiry',
              'Attempting to bypass or interfere with our security measures',
            ],
          },
        ],
      },
      {
        h: '11. Location Services',
        blocks: [
          {
            p: "Some features (such as showing nearby shops or distance to a seller) ask for your device's location. Sharing your location is optional; if you decline, those specific features may not work, but you can still use the rest of Soko normally.",
          },
        ],
      },
      {
        h: '12. Emails and Notifications',
        blocks: [
          {
            p: 'Soko sends emails about your orders, and about price drops on products in your wishlist. We may also email Sellers about their shop, products, or promotions, and email you about the status of a company listing you submitted. Push notifications are sent only if you have enabled them in your browser or device.',
          },
        ],
      },
      {
        h: '13. Third-Party Services',
        blocks: [
          {
            p: 'Soko uses third-party services to operate, including Google Sign-In (for login), OpenStreetMap and Mapbox (for maps), Vercel (hosting and image storage), Neon (database), Resend (sending emails), and WhatsApp (for optional seller and company contact). These services are governed by their own terms and privacy policies, which we encourage you to review.',
          },
        ],
      },
      {
        h: '14. Intellectual Property',
        blocks: [
          {
            p: "Soko's branding, design, and platform code are protected by copyright and other intellectual property laws. Sellers and companies retain ownership of the product photos, banners and descriptions they upload but grant Soko a license to display them on the platform, including in promotional images generated for their products.",
          },
        ],
      },
      {
        h: '15. Disclaimer of Warranties',
        blocks: [
          {
            p: 'Soko is provided "as is" and "as available," without warranties of any kind. We do not guarantee that the platform will be uninterrupted, error-free, or that any product or service listed will meet your expectations. Soko does not inspect, endorse, or guarantee the quality, safety, or legality of any product listed by Sellers or any service advertised by companies.',
          },
        ],
      },
      {
        h: '16. Limitation of Liability',
        blocks: [
          {
            p: 'To the maximum extent permitted by law, Soko and its owner(s) shall not be liable for any indirect, incidental, or consequential damages, or for any dispute, loss, or damage arising from: (a) transactions between Buyers and Sellers, or between customers and listed companies, (b) the quality, safety, or delivery of any product or service, (c) content posted by users (including reviews and company listings), or (d) unavailability or interruption of the platform. Soko facilitates discovery and communication but is not a party to, and assumes no responsibility for, the underlying transaction.',
          },
        ],
      },
      {
        h: '17. Indemnification',
        blocks: [
          {
            p: 'You agree to indemnify and hold Soko harmless from any claim or demand arising out of your use of the platform, your violation of these Terms, or your violation of any law or the rights of a third party.',
          },
        ],
      },
      {
        h: '18. Termination',
        blocks: [
          {
            p: 'We reserve the right to suspend or terminate your account for violations of these Terms or for any other reason at our discretion. You may ask us to delete your account at sokotz.com/delete-account.',
          },
        ],
      },
      {
        h: '19. Governing Law',
        blocks: [
          {
            p: 'These Terms are governed by the laws of the United Republic of Tanzania. Any dispute arising from these Terms or your use of Soko shall be subject to the jurisdiction of the courts of Tanzania.',
          },
        ],
      },
      {
        h: '20. Changes to These Terms',
        blocks: [
          {
            p: 'We may update these Terms from time to time. We will post the updated version here with a new "Last updated" date. Continued use of Soko after changes means you accept the updated Terms.',
          },
        ],
      },
    ] as Section[],
    contactTitle: '21. Contact Us',
    contactIntro: 'If you have questions about these Terms of Service, please contact us:',
    name: 'Name:',
    location: 'Location:',
    locationValue: 'Tanzania',
    sendMessage: '📧 Send us a message →',
    back: '← Back to Home',
  },
  sw: {
    title: 'Masharti ya Huduma',
    updated: 'Imesasishwa mwisho: Desemba 2026',
    intro:
      'Karibu **Soko Marketplace** ("Soko", "sisi", "yetu"). Kwa kufungua akaunti au kutumia jukwaa letu, unakubali kufungwa na Masharti haya ya Huduma. Usipokubali, tafadhali usitumie Soko.',
    sections: [
      {
        h: '1. Sifa za Mtumiaji',
        blocks: [
          {
            p: 'Lazima uwe na umri wa angalau miaka 18 ili kufungua akaunti au kutumia Soko. Kwa kutumia Soko, unathibitisha kuwa unakidhi sharti hili.',
          },
        ],
      },
      {
        h: '2. Soko ni Nini',
        blocks: [
          {
            p: 'Soko ni jukwaa la soko linalowawezesha wafanyabiashara huru ("Wauzaji") kuorodhesha bidhaa, na wateja ("Wanunuzi") kuzigundua na kuagiza kutoka kwao. **Soko haimiliki, haitengenezi, haiuzi, haisafirishi wala haichukui umiliki wa bidhaa yoyote iliyoorodheshwa kwenye jukwaa.** Kila tangazo, bei, punguzo na muamala huundwa na kudhibitiwa na Muuzaji, si Soko.',
          },
        ],
      },
      {
        h: '3. Akaunti za Watumiaji',
        blocks: [
          {
            p: 'Unawajibika kuweka siri taarifa za akaunti yako na kwa shughuli zote zinazofanyika kupitia akaunti yako. Tujulishe mara moja kuhusu matumizi yoyote yasiyoidhinishwa.',
          },
        ],
      },
      {
        h: '4. Kununua na Kuuza',
        blocks: [
          {
            ul: [
              'Wauzaji pekee ndio wanaowajibika kwa usahihi wa matangazo ya bidhaa zao, bei, na punguzo lolote wanalochagua kuweka. Soko haiongezi wala kuunda punguzo kwa niaba ya Muuzaji.',
              'Wanunuzi wanakubali kulipa bei iliyoonyeshwa wakati wa kuagiza.',
              'Wauzaji wanakubali kutimiza oda kwa usahihi na kwa wakati.',
              '**Malipo hufanyika moja kwa moja kati ya Mnunuzi na Muuzaji** (kwa mfano, pesa taslimu, pesa za simu, au njia nyingine waliyokubaliana). Soko haichakati, haishikilii wala haidhamini malipo yoyote, na si upande katika muamala.',
              'Mpango wa kuletewa na kuchukua bidhaa unakubaliwa moja kwa moja kati ya Mnunuzi na Muuzaji.',
            ],
          },
        ],
      },
      {
        h: '5. Matangazo ya Kulipia (Boost na Featured)',
        blocks: [
          {
            ul: [
              'Wauzaji wanaweza kulipa Soko ili kutangaza bidhaa kwa muda uliowekwa. **Boost** huonyesha bidhaa karibu na juu ya soko. **Featured** huruhusu bidhaa kuonekana kwenye bango la ukurasa wa mwanzo.',
              'Nafasi za matangazo ni chache, na bidhaa zilizotangazwa hupokezana. Soko haihakikishi kuwa bidhaa iliyotangazwa itaonyeshwa kwanza kila wakati, au kwa idadi maalum ya watu, wala kwamba italeta mauzo.',
              'Malipo ya matangazo hupangwa moja kwa moja na Soko. Tangazo huwashwa na Soko baada ya malipo kuthibitishwa, na hudumu kwa kipindi kilichokubaliwa.',
              'Malipo ya matangazo hayarejeshwi mara tangazo linapowashwa, isipokuwa pale Soko itakapoamua vinginevyo kwa hiari yake, kwa mfano ikiwa tangazo halikuweza kutolewa kwa sababu ya hitilafu upande wetu.',
              'Soko inaweza kuondoa tangazo, bila kurejesha malipo, ikiwa bidhaa au Muuzaji anakiuka Masharti haya.',
            ],
          },
        ],
      },
      {
        h: '6. Matangazo ya Kampuni (Huduma)',
        blocks: [
          {
            ul: [
              'Mtumiaji yeyote aliyeingia anaweza kuwasilisha tangazo la kampuni ili kutangaza biashara au huduma kwenye ukurasa wa Huduma za Soko. Tangazo lina jina la kampuni, kategoria, maelezo, namba ya simu ya WhatsApp, na hiari eneo, tovuti au kiungo cha mitandao ya kijamii, na picha ya banner.',
              'Kila tangazo hukaguliwa na Soko kabla ya kuonekana. Tunaweza kuidhinisha, kukataa au kuondoa tangazo wakati wowote, na tunaweza kuomba mabadiliko.',
              'Matangazo yaliyoidhinishwa huonyeshwa hadharani, ikiwemo namba ya simu uliyotoa, kwa kipindi kilichokubaliwa. Kipindi kikiisha, tangazo huacha kuonekana isipokuwa likifanywa upya.',
              'Ada na kipindi cha kuonyeshwa hukubaliwa na Soko kabla tangazo kuidhinishwa. Tangazo huwashwa baada ya malipo kuthibitishwa. Malipo ya matangazo hayarejeshwi mara tangazo linapowashwa, isipokuwa pale Soko itakapoamua vinginevyo kwa hiari yake.',
              'Unawajibika kwa usahihi wa tangazo lako na kuwa na leseni au kibali chochote ambacho huduma yako inahitaji. Matangazo hayapaswi kupotosha, kuwa kinyume cha sheria, kukera, wala kukiuka haki za mtu yeyote, ikiwemo haki katika picha yoyote unayopakia.',
              '**Soko haihakiki, haiidhinishi wala kudhamini kampuni au huduma yoyote iliyoorodheshwa.** Makubaliano au malipo yoyote kati ya mteja na kampuni ni kati yao, na Soko si upande katika hayo. Wateja wanapaswa kuichunguza kampuni wenyewe kabla ya kulipa.',
              'Soko inaweza kuondoa tangazo, bila kurejesha malipo, ikiwa tangazo hilo au mmiliki wake anakiuka Masharti haya.',
            ],
          },
        ],
      },
      {
        h: '7. Mpango wa Affiliate',
        blocks: [
          {
            ul: [
              'Mtumiaji yeyote aliyeingia mwenye miaka 18 au zaidi anaweza kujiunga, kupata kodi na kiungo, na kushiriki bidhaa za Soko.',
              'Kamisheni inahusu tu bidhaa ambazo Muuzaji ameziwekea kamisheni (asilimia 3 hadi 10), pale oda iliyowekwa kwa kodi ya affiliate inapowasilishwa. Affiliate anapata asilimia 70 ya kamisheni na Soko inabaki na asilimia 30.',
              'Kamisheni inasubiri angalau siku 7 na inakuwa tayari tu pale salio la Muuzaji linapotosha. Oda zilizoghairiwa hazina kamisheni. Hakuna kamisheni kwa manunuzi yako mwenyewe au duka lako mwenyewe.',
              'Affiliate anaweza kuomba malipo kiasi kilicho tayari kikifika TZS 10,000, ombi moja linalosubiri kwa wakati mmoja. Soko inalipa kwa pesa za simu. Unawajibika kutoa namba sahihi.',
              'Usitumie ujumbe taka (spam), madai ya uongo, oda bandia au kujielekeza mwenyewe. Soko inaweza kumzuia affiliate na kuzuia kamisheni zilizopatikana kwa kukiuka Masharti haya.',
            ],
          },
        ],
      },
      {
        h: '8. Salio la Muuzaji na Kamisheni',
        blocks: [
          {
            ul: [
              'Kwa kuweka kamisheni kwenye bidhaa, Muuzaji anakubali kwamba kamisheni yote ya oda zinazostahili zilizowasilishwa itakatwa kwenye salio la duka.',
              'Wauzaji wanaongeza salio kwa kuilipa Soko kwa pesa za simu. Salio likiwa halitoshi, kamisheni inabaki inasubiri na itakatwa baadaye.',
              'Muuzaji anaweza kubadilisha au kuondoa kamisheni ya bidhaa wakati wowote. Hii haifuti kamisheni ambazo tayari zimerekodiwa.',
            ],
          },
        ],
      },
      {
        h: '9. Maoni na Maudhui ya Watumiaji',
        blocks: [
          {
            p: 'Ukadiriaji na maoni yanaakisi maoni binafsi ya mteja aliyeyaandika, si msimamo wa Soko. Hatuhakiki usahihi wa maoni. Tunaweza kuondoa maudhui yoyote yanayokiuka Masharti haya, yenye matusi, au yaliyoripotiwa kuwa ya uongo, lakini hatulazimiki kufuatilia maudhui yote na hatuwajibiki kwa maudhui yaliyowasilishwa na watumiaji.',
          },
        ],
      },
      {
        h: '10. Shughuli Zilizokatazwa',
        blocks: [
          {
            ul: [
              'Kuorodhesha bidhaa au huduma haramu, bandia au zilizopigwa marufuku',
              'Udanganyifu, upotoshaji au shughuli za kuhadaa, ikiwemo maoni bandia na matangazo ya kampuni ya uongo',
              'Kuwanyanyasa au kuwatukana watumiaji wengine',
              'Kutumia vibaya taarifa za mawasiliano (namba ya simu, WhatsApp) zilizopatikana kupitia jukwaa kwa madhumuni yasiyohusiana na oda au swali halali',
              'Kujaribu kukwepa au kuingilia hatua zetu za usalama',
            ],
          },
        ],
      },
      {
        h: '11. Huduma za Eneo',
        blocks: [
          {
            p: 'Baadhi ya vipengele (kama kuonyesha maduka ya karibu au umbali hadi kwa muuzaji) huomba eneo la kifaa chako. Kushiriki eneo lako ni hiari; ukikataa, vipengele hivyo huenda visifanye kazi, lakini bado unaweza kutumia sehemu nyingine za Soko kama kawaida.',
          },
        ],
      },
      {
        h: '12. Barua Pepe na Arifa',
        blocks: [
          {
            p: 'Soko hutuma barua pepe kuhusu oda zako, na kuhusu kushuka kwa bei za bidhaa zilizo kwenye orodha yako ya matamanio. Tunaweza pia kuwatumia Wauzaji barua pepe kuhusu duka lao, bidhaa au matangazo, na kukutumia barua pepe kuhusu hali ya tangazo la kampuni uliloliwasilisha. Arifa za simu (push) hutumwa tu ikiwa umeziwezesha kwenye kivinjari au kifaa chako.',
          },
        ],
      },
      {
        h: '13. Huduma za Watu Wengine',
        blocks: [
          {
            p: 'Soko hutumia huduma za watu wengine kufanya kazi, ikiwemo Google Sign-In (kuingia), OpenStreetMap na Mapbox (ramani), Vercel (hifadhi ya tovuti na picha), Neon (hifadhidata), Resend (kutuma barua pepe), na WhatsApp (kwa mawasiliano ya hiari na muuzaji na kampuni). Huduma hizi zinasimamiwa na masharti na sera zao za faragha, ambazo tunakuhimiza kuzipitia.',
          },
        ],
      },
      {
        h: '14. Haki Miliki',
        blocks: [
          {
            p: 'Chapa, muundo na msimbo wa jukwaa la Soko vinalindwa na hakimiliki na sheria nyingine za haki miliki. Wauzaji na kampuni wanabaki wamiliki wa picha za bidhaa, mabango na maelezo wanayopakia, lakini wanaipa Soko leseni ya kuyaonyesha kwenye jukwaa, ikiwemo kwenye picha za matangazo zinazotengenezwa kwa ajili ya bidhaa zao.',
          },
        ],
      },
      {
        h: '15. Kukanusha Dhamana',
        blocks: [
          {
            p: 'Soko hutolewa "kama ilivyo" na "kama inavyopatikana", bila dhamana ya aina yoyote. Hatuhakikishi kuwa jukwaa halitakatika, halina hitilafu, wala kwamba bidhaa au huduma yoyote iliyoorodheshwa itakidhi matarajio yako. Soko haikagui, haiidhinishi wala kudhamini ubora, usalama au uhalali wa bidhaa yoyote iliyoorodheshwa na Wauzaji au huduma yoyote iliyotangazwa na kampuni.',
          },
        ],
      },
      {
        h: '16. Kikomo cha Uwajibikaji',
        blocks: [
          {
            p: 'Kwa kiwango cha juu kinachoruhusiwa na sheria, Soko na mmiliki (au wamiliki) wake hawatawajibika kwa hasara zisizo za moja kwa moja, za bahati mbaya au za matokeo, wala kwa mgogoro, hasara au uharibifu wowote unaotokana na: (a) miamala kati ya Wanunuzi na Wauzaji, au kati ya wateja na kampuni zilizoorodheshwa, (b) ubora, usalama au uwasilishaji wa bidhaa au huduma yoyote, (c) maudhui yaliyowekwa na watumiaji (ikiwemo maoni na matangazo ya kampuni), au (d) kutopatikana au kukatika kwa jukwaa. Soko hurahisisha kugundua na mawasiliano, lakini si upande katika muamala wenyewe na haichukui jukumu lolote kuuhusu.',
          },
        ],
      },
      {
        h: '17. Fidia',
        blocks: [
          {
            p: 'Unakubali kuifidia Soko na kuilinda dhidi ya madai au mahitaji yoyote yanayotokana na matumizi yako ya jukwaa, kukiuka kwako Masharti haya, au kukiuka kwako sheria yoyote au haki za mtu mwingine.',
          },
        ],
      },
      {
        h: '18. Kusitisha Akaunti',
        blocks: [
          {
            p: 'Tunahifadhi haki ya kusimamisha au kufunga akaunti yako kwa kukiuka Masharti haya au kwa sababu nyingine yoyote kwa hiari yetu. Unaweza kutuomba tufute akaunti yako kwenye sokotz.com/delete-account.',
          },
        ],
      },
      {
        h: '19. Sheria Inayotawala',
        blocks: [
          {
            p: 'Masharti haya yanatawaliwa na sheria za Jamhuri ya Muungano wa Tanzania. Mgogoro wowote unaotokana na Masharti haya au matumizi yako ya Soko utakuwa chini ya mamlaka ya mahakama za Tanzania.',
          },
        ],
      },
      {
        h: '20. Mabadiliko ya Masharti Haya',
        blocks: [
          {
            p: 'Tunaweza kusasisha Masharti haya mara kwa mara. Tutaweka toleo lililosasishwa hapa likiwa na tarehe mpya ya "Imesasishwa mwisho". Kuendelea kutumia Soko baada ya mabadiliko kunamaanisha unakubali Masharti yaliyosasishwa.',
          },
        ],
      },
    ] as Section[],
    contactTitle: '21. Wasiliana Nasi',
    contactIntro: 'Ikiwa una maswali kuhusu Masharti haya ya Huduma, tafadhali wasiliana nasi:',
    name: 'Jina:',
    location: 'Mahali:',
    locationValue: 'Tanzania',
    sendMessage: '📧 Tutumie ujumbe →',
    back: '← Rudi Mwanzo',
  },
};

export default function TermsContent() {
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
                <p key={i} className="text-night/80">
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