import { Link } from 'react-router';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Headphones,
  HeartPulse,
  Info,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import type { SupportedLanguage } from '@/context';

export interface HomeHeroProps {
  readonly language: SupportedLanguage;
}

/**
 * Cinematic Swasth Bharat Yojna Homepage Hero Section.
 * Deep emerald, premium teal, crisp white, and subtle saffron accents with
 * floating glassmorphism benefit cards and an elevated trust strip below.
 * Contains zero government seals, emblems, or unauthorized portraits.
 */
export function HomeHero({ language }: HomeHeroProps) {
  const isHi = language === 'hi';

  const copy = isHi
    ? {
        headline: 'आपके परिवार की सेहत, हमारी प्राथमिकता',
        supporting: 'स्वास्थ्य सुरक्षा की दिशा में एक बेहतर कदम।',
        primaryCta: 'अभी पंजीकरण करें',
        secondaryCta: 'योजना जानें',
        highlights: [
          'किफायती स्वास्थ्य बीमा विकल्प और स्पष्ट तुलना',
          'सत्यापित अस्पताल खोज और पात्रता मार्गदर्शन',
          'सरल एवं सुरक्षित डिजिटल परिवार सत्यापन',
        ],
        floatingTopTitle: 'सत्यापित अस्पताल नेटवर्क',
        floatingTopSub: 'राज्यों और जिलों में खोजें',
        floatingBottomTitle: 'परिवार प्रोफ़ाइल सत्यापन',
        floatingBottomSub: 'सरल, पारदर्शी डिजिटल प्रक्रिया',
        photoAlt:
          'एक उज्ज्वल क्लिनिक में माता, पिता और बच्चे के साथ आत्मीयता से परामर्श करती भारतीय चिकित्सक',
        trustAria: 'प्रमुख मंच विश्वास बिंदु',
        trustItems: [
          {
            title: 'स्वास्थ्य सुरक्षा',
            subtitle: 'योजना व पात्रता मार्गदर्शन',
            Icon: HeartPulse,
          },
          {
            title: 'परिवार के लिए कवरेज',
            subtitle: 'सदस्य प्रोफ़ाइल और तुलना',
            Icon: Users,
          },
          {
            title: 'पारदर्शी सेवा',
            subtitle: 'स्वतंत्र एवं स्पष्ट प्रक्रिया',
            Icon: ShieldCheck,
          },
          {
            title: 'सहायता केंद्र',
            subtitle: 'द्विभाषी नागरिक सहायता',
            Icon: Headphones,
          },
        ],
      }
    : {
        headline: 'Your Family’s Health, Our Top Priority',
        supporting: 'A smarter, simpler step toward verified healthcare protection.',
        primaryCta: 'Register Now',
        secondaryCta: 'Explore Schemes',
        highlights: [
          'Affordable health insurance options & clear comparison',
          'Verified hospital discovery across states and districts',
          'Simple, transparent digital family profile verification',
        ],
        floatingTopTitle: 'Verified Hospitals',
        floatingTopSub: 'Search across Indian districts',
        floatingBottomTitle: 'Family Verification',
        floatingBottomSub: 'Transparent digital workflow',
        photoAlt:
          'Indian doctor consulting warmly with a mother, father, and child in a bright clinic',
        trustAria: 'Key platform trust highlights',
        trustItems: [
          {
            title: 'Health Protection',
            subtitle: 'Guided scheme & plan discovery',
            Icon: HeartPulse,
          },
          {
            title: 'Family Coverage',
            subtitle: 'Household profile & comparison',
            Icon: Users,
          },
          {
            title: 'Transparent Service',
            subtitle: 'Independent & clear workflow',
            Icon: ShieldCheck,
          },
          {
            title: 'Help Centre',
            subtitle: 'Bilingual citizen assistance',
            Icon: Headphones,
          },
        ],
      };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Full-Width Cinematic Hero Banner */}
      <section
        aria-labelledby="home-hero-heading"
        className="relative overflow-hidden rounded-3xl border border-emerald-800/60 bg-gradient-to-br from-[#032b28] via-[#065f46] to-[#0f766e] text-white shadow-xl"
      >
        {/* Ambient radial lighting orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 right-1/4 h-72 w-72 rounded-full bg-teal-300/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -bottom-20 h-72 w-72 rounded-full bg-amber-400/20 blur-3xl"
        />

        {/* Subtle 3D-inspired medical shield & pulse decorative SVG (top-right ambient) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 220"
          fill="none"
          className="pointer-events-none absolute top-4 right-6 hidden h-44 w-44 opacity-20 lg:block"
        >
          <defs>
            <linearGradient id="hero3dShield" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#5eead4" stopOpacity="0.25" />
            </linearGradient>
          </defs>
          <path
            d="M110 20L185 52V112C185 159 152 197 110 208C68 197 35 159 35 112V52L110 20Z"
            fill="url(#hero3dShield)"
            stroke="#99f6e4"
            strokeWidth="2"
          />
          <path
            d="M110 74V146M74 110H146"
            stroke="#ffffff"
            strokeWidth="12"
            strokeLinecap="round"
          />
        </svg>

        {/* Subtle tricolour-inspired saffron & emerald ribbon curve at bottom */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 140"
          preserveAspectRatio="none"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-20 w-full opacity-90 sm:h-28"
        >
          <path
            d="M0 125C360 115 740 70 1200 18V140H0V125Z"
            fill="#f59e0b"
            fillOpacity="0.20"
          />
          <path
            d="M0 135C420 122 800 88 1200 48V140H0V135Z"
            fill="#10b981"
            fillOpacity="0.22"
          />
        </svg>

        {/* Main 2-Column Hero Grid */}
        <div className="relative z-10 grid grid-cols-1 items-center gap-10 px-6 py-9 sm:px-10 sm:py-12 lg:grid-cols-12 lg:gap-12 lg:px-14 lg:py-14">
          {/* Left Side: Headline, Supporting Copy, Verified Benefits, Dual CTAs */}
          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-3.5">
              <h1
                id="home-hero-heading"
                className="text-3xl font-extrabold tracking-tight text-white drop-shadow-xs sm:text-4xl lg:text-[2.85rem] lg:leading-[1.15]"
              >
                {copy.headline}
              </h1>
              <p className="max-w-xl text-base font-medium leading-relaxed text-emerald-50/90 sm:text-lg lg:text-xl">
                {copy.supporting}
              </p>
            </div>

            <ul className="space-y-2.5">
              {copy.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm font-medium text-emerald-50/95 sm:text-base"
                >
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to={ROUTES.auth.register}
                className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-950/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-amber-300 hover:to-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:text-base"
              >
                <span>{copy.primaryCta}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                to={ROUTES.public.insurancePlans}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/30 bg-white/12 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-base"
              >
                <Info className="h-4 w-4 text-emerald-200" aria-hidden="true" />
                <span>{copy.secondaryCta}</span>
              </Link>
            </div>
          </div>

          {/* Right Side: Large Indian Family Photograph + Floating Glassmorphism Benefit Cards */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl lg:max-w-none">
              {/* Soft outer glow behind family photo */}
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-amber-400/25 via-emerald-300/20 to-white/25 blur-xl"
              />

              {/* Elevated Photo Frame */}
              <div className="relative overflow-hidden rounded-3xl border border-white/25 bg-emerald-950/40 shadow-2xl">
                <picture>
                  <source
                    type="image/webp"
                    srcSet="/images/hero-family-consultation-640.webp 640w, /images/hero-family-consultation.webp 1200w"
                    sizes="(max-width: 767px) 100vw, (max-width: 1023px) 80vw, 580px"
                  />
                  <img
                    src="/images/hero-family-consultation.jpg"
                    alt={copy.photoAlt}
                    width={1200}
                    height={896}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    className="aspect-[4/3] w-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                  />
                </picture>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-950/35 via-transparent to-transparent"
                />
              </div>

              {/* Floating Glassmorphism Card 1 (Top-Left on sm+) */}
              <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/40 bg-white/90 px-4 py-3 text-slate-900 shadow-xl backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5 sm:absolute sm:-top-4 sm:-left-4 sm:mt-0 sm:max-w-[235px]">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-700 text-white shadow-sm">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-emerald-950 sm:text-sm">
                    {copy.floatingTopTitle}
                  </p>
                  <p className="truncate text-[11px] font-medium text-slate-600">
                    {copy.floatingTopSub}
                  </p>
                </div>
              </div>

              {/* Floating Glassmorphism Card 2 (Bottom-Right on sm+) */}
              <div className="mt-2.5 flex items-center gap-3 rounded-2xl border border-white/40 bg-white/90 px-4 py-3 text-slate-900 shadow-xl backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5 sm:absolute sm:-right-3 sm:-bottom-4 sm:mt-0 sm:max-w-[245px]">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 shadow-sm">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-emerald-950 sm:text-sm">
                    {copy.floatingBottomTitle}
                  </p>
                  <p className="truncate text-[11px] font-medium text-slate-600">
                    {copy.floatingBottomSub}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Refined Trust-Information Strip Below the Hero */}
      <section
        aria-label={copy.trustAria}
        className="rounded-2xl border border-brand-200/80 bg-white/95 px-5 py-4 shadow-sm backdrop-blur-xs sm:px-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {copy.trustItems.map((item) => {
            const Icon = item.Icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3.5 rounded-xl px-2 py-1.5 transition-colors duration-150 hover:bg-emerald-50/70"
              >
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-800 shadow-2xs">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-brand-950">{item.title}</p>
                  <p className="truncate text-xs text-ink-secondary">{item.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
