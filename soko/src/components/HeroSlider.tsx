'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/components/LanguageProvider';

const TEXT = {
  en: {
    welcomeTitle: 'Welcome to Soko',
    welcomeSubtitle: 'Discover products from Tanzanian sellers',
    browse: 'Browse categories',
    adTitle: 'Your product here',
    adSubtitle: 'Show it to every visitor on this banner.',
    adBadge: 'For sellers',
    promote: 'Promote product',
    from: 'From',
    seller: 'Soko Seller',
    featured: 'Featured',
    view: 'View Product',
    loading: 'Loading...',
    previous: 'Previous slide',
    next: 'Next slide',
    goTo: 'Go to slide',
  },
  sw: {
    welcomeTitle: 'Karibu Soko',
    welcomeSubtitle: 'Gundua bidhaa za wauzaji wa Tanzania',
    browse: 'Angalia kategoria',
    adTitle: 'Bidhaa yako hapa',
    adSubtitle: 'Ionyeshe kwa kila mgeni kwenye bango hili.',
    adBadge: 'Kwa wauzaji',
    promote: 'Tangaza bidhaa',
    from: 'Kutoka',
    seller: 'Muuzaji wa Soko',
    featured: 'Maalum',
    view: 'Angalia bidhaa',
    loading: 'Inapakia...',
    previous: 'Slaidi iliyopita',
    next: 'Slaidi inayofuata',
    goTo: 'Nenda slaidi ya',
  },
};

export default function HeroSlider() {
  const { lang } = useTranslation();
  const x = TEXT[lang];
  const [products, setProducts] = useState<any[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [loading, setLoading] = useState(true);
  const slideIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch only products with an active Featured promotion
  useEffect(() => {
    fetch('/api/products?hero=1')
      .then((r) => r.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  // Built on every render so the text follows the chosen language.
  const welcomeSlide: any = {
    id: 'demo-welcome',
    kind: 'info',
    title: x.welcomeTitle,
    subtitle: x.welcomeSubtitle,
    badge: 'Soko',
    ctaText: x.browse,
    ctaLink: '/categories',
    emoji: '🛍️',
  };

  // Always shown as the last slide, so sellers keep seeing that the space is for sale.
  const sellerAdSlide: any = {
    id: 'demo-sell',
    kind: 'ad',
    title: x.adTitle,
    subtitle: x.adSubtitle,
    badge: x.adBadge,
    ctaText: x.promote,
    ctaLink: '/dashboard/business/billing',
    emoji: '📣',
  };

  const productSlides = products.map((product: any) => ({
    id: product.id,
    kind: 'product',
    title: product.name,
    subtitle: `${x.from} ${product.business?.name || x.seller}`,
    image: product.imageUrl,
    ctaText: x.view,
    ctaLink: `/product/${product.id}`,
    badge: product.category?.name || x.featured,
    price: product.price,
  }));

  const slides: any[] = productSlides.length
    ? [...productSlides, sellerAdSlide]
    : [welcomeSlide, sellerAdSlide];

  // Auto play
  useEffect(() => {
    if (isAutoPlaying && slides.length > 1) {
      slideIntervalRef.current = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 5000);
    }
    return () => {
      if (slideIntervalRef.current) {
        clearInterval(slideIntervalRef.current);
      }
    };
  }, [isAutoPlaying, slides.length]);

  const handleMouseEnter = () => setIsAutoPlaying(false);
  const handleMouseLeave = () => setIsAutoPlaying(true);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlaying(true);
  };

  const goToPrev = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setIsAutoPlaying(true);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setIsAutoPlaying(true);
  };

  const ctaClass =
    'inline-flex items-center gap-1.5 md:gap-2 px-4 py-2 md:px-5 md:py-2.5 bg-[#F0602E] hover:bg-[#D9501F] text-white text-xs md:text-base font-bold rounded-full whitespace-nowrap transition-all hover:scale-[1.03] shadow-lg';

  const ctaContent = (slide: any) => (
    <>
      {slide.price !== undefined && slide.price !== null
        ? `TZS ${Number(slide.price).toLocaleString()}`
        : slide.ctaText}
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M5 12h14M12 5l7 7-7 7" />
      </svg>
    </>
  );

  if (loading) {
    return (
      <div className="relative overflow-hidden rounded-3xl h-[340px] md:h-[300px] bg-market-100 animate-pulse flex items-center justify-center">
        <p className="text-market-600/50">{x.loading}</p>
      </div>
    );
  }

  return (
    <div
      className="relative overflow-hidden rounded-3xl shadow-lg"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative h-[340px] md:h-[300px] lg:h-[340px] bg-[#1D55D6]">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-all duration-700 ease-in-out ${
              index === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
            }`}
          >
            {/* Blue brand background */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0A3AA8] via-[#1D55D6] to-[#2F6FED]" />

            {/* Phones, product slides: whole photo on top, details below */}
            {slide.kind === 'product' && (
              <div className="md:hidden relative h-full flex flex-col">
                <Link href={slide.ctaLink} className="relative block h-[230px] bg-white border-b-[6px] border-[#F0602E]">
                  {slide.image && <img src={slide.image} alt={slide.title} className="w-full h-full object-contain" />}
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-[#F0602E] text-white">
                    ⚡ {slide.badge}
                  </span>
                </Link>
                <div className="flex items-start justify-between gap-3 px-4 pt-3">
                  <div className="min-w-0">
                    <h2 className="font-display font-bold text-lg text-white leading-tight line-clamp-2">{slide.title}</h2>
                    <p className="text-white/85 text-xs mt-1 line-clamp-1">{slide.subtitle}</p>
                  </div>
                  <Link href={slide.ctaLink} className={`${ctaClass} shrink-0`}>
                    {ctaContent(slide)}
                  </Link>
                </div>
              </div>
            )}

            {/* Computers for product slides, all screens for the other slides */}
            <div className={slide.kind === 'product' ? 'hidden md:block relative h-full' : 'relative h-full'}>
              {slide.kind === 'product' ? (
                <div className="absolute right-0 top-0 h-full w-[42%] rounded-l-[80px] overflow-hidden border-l-[6px] border-[#F0602E] bg-white">
                  {slide.image && (
                    <div
                      className="absolute inset-0 bg-cover bg-center"
                      style={{ backgroundImage: `url("${slide.image}")` }}
                    />
                  )}
                </div>
              ) : (
                <div className="absolute right-0 top-0 h-full w-[30%] md:w-[42%] flex items-center justify-center rounded-l-[48px] md:rounded-l-[80px] bg-white/10 border-l-[6px] border-[#F0602E]">
                  <span className="text-5xl md:text-9xl">{slide.emoji}</span>
                </div>
              )}

              {/* Text */}
              <div className="relative h-full flex items-center pl-12 pr-4 md:pl-20 md:pr-10">
                <div className="max-w-[70%] md:max-w-[52%]">
                  {slide.badge && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold mb-2 bg-[#F0602E] text-white">
                      ⚡ {slide.badge}
                    </span>
                  )}

                  <h2 className="font-display font-bold text-xl md:text-5xl text-white leading-tight line-clamp-2">
                    {slide.title}
                  </h2>

                  <p className="text-white/85 font-medium text-xs md:text-base mt-1.5 line-clamp-2">
                    {slide.subtitle}
                  </p>

                  <Link href={slide.ctaLink} className={`${ctaClass} mt-3 md:mt-4`}>
                    {ctaContent(slide)}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Dots + arrows */}
        {slides.length > 1 && (
          <>
            <div className="absolute bottom-3 left-4 md:left-20 flex gap-2 z-10">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === currentSlide ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/70'
                  }`}
                  aria-label={`${x.goTo} ${index + 1}`}
                />
              ))}
            </div>

            <button
              onClick={goToPrev}
              className="absolute left-2 top-[115px] md:top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-night/80 hover:bg-night transition flex items-center justify-center text-white z-10 shadow-md"
              aria-label={x.previous}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            <button
              onClick={goToNext}
              className="absolute right-2 top-[115px] md:top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-night/80 hover:bg-night transition flex items-center justify-center text-white z-10 shadow-md"
              aria-label={x.next}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </>
        )}
      </div>
    </div>
  );
}