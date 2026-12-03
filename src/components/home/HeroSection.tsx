import { Link } from 'react-router-dom';
import { ArrowRight, Globe2, MapPin, Package, Ship } from 'lucide-react';
import { LiquidWave } from '@/components/ui/LiquidWave';
import { Reveal } from '@/components/ui/Reveal';
import { COMPANY } from '@/lib/company';
import { GLOBAL_REGIONS } from '@/lib/services-data';

const HERO_PHOTO = '/images/hero-1000.webp';
const HERO_SRCSET = '/images/hero-560.webp 560w, /images/hero-1000.webp 1000w';

const STATS = [
  { icon: Globe2, value: `${GLOBAL_REGIONS.length}`, label: 'Regions Served' },
  { icon: Ship, value: '4', label: 'Service Groups' },
  { icon: Package, value: '6', label: 'Product Categories' },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-ink-50">
      <div className="pointer-events-none absolute inset-0">
        <div className="liquid-blob -left-32 top-24 h-[30rem] w-[30rem] bg-gold-100" />
        <div className="liquid-blob -right-24 top-0 h-[26rem] w-[26rem] bg-gold-200/60" style={{ animationDelay: '-5s' }} />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-14 sm:px-8 sm:pb-40 lg:grid-cols-12 lg:gap-12 lg:pt-20">
        <div className="lg:col-span-6">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-300 bg-gold-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-gold-800">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-500" />
              Trade, Sourcing &amp; Logistics
            </span>
            <h1 className="mt-7 text-[2.3rem] font-semibold leading-[1.12] text-ink-900 min-[400px]:text-5xl sm:text-6xl xl:text-7xl">
              Trade That{' '}
              <span className="text-gold-shimmer py-[0.08em] [-webkit-box-decoration-break:clone] [box-decoration-break:clone]">
                Reaches Every Continent
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-600">
              We connect you with trusted suppliers and deliver end-to-end logistics, travel and immigration support, and
              quality goods, all managed by one partner wherever your business operates.
            </p>
          </Reveal>

          <Reveal delay={120}>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Link
                to="/shop"
                className="liquid-fill inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink-900 px-8 py-4 text-sm font-semibold text-white shadow-soft transition hover:shadow-gold sm:w-auto"
              >
                <span className="relative z-10 inline-flex items-center gap-2">
                  Shop now
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
              <Link
                to="/services"
                className="liquid-fill inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold-400 bg-white px-8 py-4 text-sm font-semibold text-ink-900 sm:w-auto"
              >
                <span className="relative z-10">Explore services</span>
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href="#nairobi-hub"
                className="inline-flex max-w-full items-start gap-2 rounded-2xl border border-gold-300 bg-gold-50 px-4 py-2.5 text-left text-sm font-semibold leading-snug text-ink-900 transition hover:border-gold-500 hover:bg-gold-100 sm:items-center sm:rounded-full sm:py-2"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-700 sm:mt-0" />
                <span className="min-w-0">Visit us: {COMPANY.hub.address}</span>
              </a>
            </div>
          </Reveal>
        </div>

        <Reveal delay={150} className="lg:col-span-6">
          <div className="relative mx-auto w-full max-w-xl">
            <div className="gold-ring animate-spin-slow absolute -inset-4 rounded-[3rem] opacity-60 blur-[2px]" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-ink-900 shadow-gold sm:aspect-[5/4]">
              <img
                src={HERO_PHOTO}
                srcSet={HERO_SRCSET}
                sizes="(max-width: 640px) 92vw, 576px"
                width={1000}
                height={563}
                fetchPriority="high"
                decoding="async"
                alt="Aerial view of a container port at sunset"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/45 via-transparent to-transparent" />
            </div>

            <div className="absolute -bottom-8 -left-4 flex h-32 w-32 items-center justify-center rounded-full bg-white p-1 shadow-gold animate-float sm:-left-8">
              <img src="/images/logo.webp" alt={`${COMPANY.name} logo`} width={512} height={512} className="h-full w-full rounded-full object-contain" />
            </div>

            <div className="absolute left-4 right-4 top-5 rounded-2xl border border-gold-200 bg-white/95 px-5 py-4 shadow-gold backdrop-blur sm:left-auto sm:-right-6 sm:top-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">From the shop</p>
              <p className="mt-1 font-display text-lg font-semibold leading-snug text-ink-900 sm:text-xl">Quality goods, shipped worldwide</p>
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal delay={200} className="relative z-10 mx-auto max-w-5xl px-5 pb-16 sm:-mt-28 sm:px-8 sm:pb-0">
        <ul className="grid grid-cols-3 gap-3 sm:gap-4 sm:rounded-[2rem] sm:border sm:border-gold-200 sm:bg-white/90 sm:p-4 sm:shadow-gold sm:backdrop-blur-xl">
          {STATS.map(({ icon: Icon, value, label }) => (
            <li
              key={label}
              className="flex flex-col items-center gap-3 rounded-2xl border border-gold-200 bg-white px-2 py-5 text-center shadow-soft transition hover:bg-gold-50 sm:flex-row sm:gap-4 sm:border-0 sm:bg-transparent sm:px-5 sm:py-4 sm:text-left sm:shadow-none"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-400 text-ink-900 sm:h-12 sm:w-12">
                <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-3xl font-semibold leading-none text-ink-900">{value}</p>
                <p className="mt-1.5 text-xs leading-tight text-ink-500 sm:mt-1 sm:text-sm">{label}</p>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>

      <LiquidWave gradientId="hero-wave" className="bottom-0 h-40" />
    </section>
  );
}
