import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plane, Ship } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { COMPANY, whatsappLink } from '@/lib/company';

/* ------------------------------------------------------------------ */
/* Hero chart: how long does it take, Guangzhou to Nairobi             */
/* ------------------------------------------------------------------ */

const AXIS_MAX_DAYS = 60;
const AXIS_TICKS = [0, 15, 30, 45, 60];
const pct = (days: number) => `${(days / AXIS_MAX_DAYS) * 100}%`;

const ROUTES = [
  { label: 'Express delivery', icon: Plane, usualEnd: 7, stretchTo: 7, note: 'About 1 week' },
  { label: 'Sea freight', icon: Ship, usualEnd: 45, stretchTo: 60, note: '30 to 45 days, up to 60' },
];

export function TransitChart() {
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setGrown(true), 250);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <figure className="rounded-2xl border border-white/15 bg-ink-800 p-6 sm:p-8">
      <figcaption className="font-display text-2xl font-semibold text-white sm:text-3xl">
        How long it takes from Guangzhou to Nairobi
      </figcaption>

      <div className="mt-8 space-y-7">
        {ROUTES.map((route) => {
          const Icon = route.icon;
          return (
            <div key={route.label}>
              <div className="flex items-baseline justify-between gap-4">
                <span className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Icon className="h-4 w-4 text-gold-300" aria-hidden="true" />
                  {route.label}
                </span>
                <span className="text-sm text-gold-200">{route.note}</span>
              </div>
              <div className="relative mt-3 h-4 rounded-full bg-white/10">
                <div
                  className={`absolute inset-0 origin-left transition-transform duration-[1400ms] ease-out motion-reduce:transition-none ${
                    grown ? 'scale-x-100' : 'scale-x-0'
                  }`}
                >
                  <span
                    className="absolute inset-y-0 left-0 rounded-full bg-gold-400"
                    style={{ width: pct(route.usualEnd) }}
                  />
                  {route.stretchTo > route.usualEnd && (
                    <span
                      className="absolute inset-y-0 rounded-r-full border border-dashed border-gold-400/70"
                      style={{
                        left: pct(route.usualEnd),
                        width: pct(route.stretchTo - route.usualEnd),
                        backgroundImage:
                          'repeating-linear-gradient(135deg, rgba(217,169,58,0.45) 0 4px, transparent 4px 9px)',
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative mt-3 h-5 text-xs text-ink-300" aria-hidden="true">
        {AXIS_TICKS.map((tick) => (
          <span
            key={tick}
            className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
            style={{ left: pct(tick) }}
          >
            {tick}
          </span>
        ))}
      </div>
      <p className="mt-1 text-xs text-ink-300">Estimated days</p>

      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs text-ink-200">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-6 rounded-full bg-gold-400" aria-hidden="true" />
          Usual delivery time
        </span>
        <span className="flex items-center gap-2">
          <span
            className="h-2.5 w-6 rounded-full border border-dashed border-gold-400/70"
            style={{ backgroundImage: 'repeating-linear-gradient(135deg, rgba(217,169,58,0.45) 0 3px, transparent 3px 6px)' }}
            aria-hidden="true"
          />
          Can stretch to
        </span>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-ink-300">
        These are estimates. Customs, policy changes and other things outside our control can change them.
      </p>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Rate card                                                           */
/* ------------------------------------------------------------------ */

const RATES = [
  {
    name: 'Sourcing',
    detail: 'You get evidence of the work done and details of the suppliers we found.',
    price: 'About USD 100 a day',
    sub: 'Three days: USD 300',
  },
  {
    name: 'China visa, new applicant',
    detail: 'Our processing fee, charged separately from the embassy fee.',
    price: 'KSh 30,000',
    sub: 'Processing fee',
  },
  {
    name: 'China visa, returning applicant',
    detail: 'Our processing fee, charged separately from the embassy fee.',
    price: 'KSh 20,000',
    sub: 'Processing fee',
  },
  {
    name: 'Cargo, supplier payments, travel packages',
    detail: 'Priced by the size and details of your request.',
    price: 'Quoted per request',
    sub: 'Ask for a quote',
  },
];

export function RateCard() {
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <div>
        <h2 className="text-4xl font-semibold leading-tight sm:text-5xl">What it costs</h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-600">
          Fixed fees where we have them, a quote for everything else. You see the price before you pay.
        </p>

        <aside className="mt-8 rounded-2xl border border-gold-200 bg-gold-50 p-6">
          <h3 className="text-xl font-semibold">About the visa fee</h3>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-700">
            <li className="flex gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
              Embassy fees are separate and paid to the embassy. They follow the embassy's own refund rules.
            </li>
            <li className="flex gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
              The embassy makes the final decision. We do not issue visas and cannot guarantee approval.
            </li>
            <li className="flex gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
              If an application is refused, we may help you reapply without another processing fee.
            </li>
          </ul>
        </aside>
      </div>

      <dl className="divide-y divide-ink-200 border-y border-ink-200">
        {RATES.map((rate) => (
          <div key={rate.name} className="grid gap-2 py-6 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-8">
            <div>
              <dt className="text-lg font-semibold text-ink-900">{rate.name}</dt>
              <dd className="mt-1 max-w-sm text-sm leading-relaxed text-ink-500">{rate.detail}</dd>
            </div>
            <dd className="sm:text-right">
              <span className="block font-display text-3xl font-semibold leading-tight text-ink-900">{rate.price}</span>
              <span className="text-sm text-ink-500">{rate.sub}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* How an order works                                                  */
/* ------------------------------------------------------------------ */

const STEPS = [
  { title: 'Send an enquiry', text: 'Tell us what you need on WhatsApp or the enquiry form.' },
  { title: 'Get a quotation', text: 'We reply with the price and the expected timeline.' },
  { title: 'Make your payment', text: 'Pay using the payment details in your quotation.' },
  { title: 'Receive confirmation', text: 'You get confirmation of payment and a receipt.' },
  { title: 'Follow progress', text: 'Track your order from purchase to delivery.' },
];

export function ProcessSteps() {
  return (
    <div>
      <h2 className="max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">How an order works</h2>
      <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
        {STEPS.map((step, index) => (
          <li key={step.title} className="relative lg:pr-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink-900 font-display text-lg font-semibold text-gold-300">
                {index + 1}
              </span>
              {index < STEPS.length - 1 && (
                <span className="hidden h-px flex-1 bg-gradient-to-r from-gold-400 to-gold-200 lg:block" aria-hidden="true" />
              )}
            </div>
            <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">{step.text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-10 text-sm text-ink-600">
        Already ordered?{' '}
        <Link to="/track" className="font-semibold text-gold-700 underline underline-offset-4 hover:text-gold-800">
          Track your order
        </Link>
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Build your own package                                              */
/* ------------------------------------------------------------------ */

const PACKAGE_PARTS = [
  'China visa assistance',
  'Flight booking',
  'Hotel booking',
  'Ground handling',
  'Sourcing',
  'Shipping and logistics',
];

export function PackageBuilder() {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (part: string) =>
    setPicked((current) => (current.includes(part) ? current.filter((item) => item !== part) : [...current, part]));

  const message = `Hello ${COMPANY.name}, I'd like a quote for a package with: ${picked.join(', ')}.`;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <div>
        <h2 className="text-4xl font-semibold leading-tight text-white sm:text-5xl">Build your own package</h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-200">
          Travel, sourcing and shipping can be bundled, or booked one at a time. Pick what you need and we will quote
          it.
        </p>
      </div>

      <div>
        <p className="text-sm font-medium text-gold-200" id="package-label">
          Choose any that apply
        </p>
        <div role="group" aria-labelledby="package-label" className="mt-4 flex flex-wrap gap-3">
          {PACKAGE_PARTS.map((part) => {
            const active = picked.includes(part);
            return (
              <button
                key={part}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(part)}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 ${
                  active
                    ? 'border-gold-400 bg-gold-400 text-ink-900'
                    : 'border-white/25 text-white hover:border-gold-300'
                }`}
              >
                {active && <Check className="h-4 w-4" aria-hidden="true" />}
                {part}
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          {picked.length > 0 ? (
            <a
              href={whatsappLink(message)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-7 py-3.5 text-sm font-semibold text-ink-900 transition hover:bg-gold-300"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Request a quote for {picked.length} {picked.length === 1 ? 'service' : 'services'}
            </a>
          ) : (
            <span className="inline-flex cursor-not-allowed items-center gap-2 rounded-full bg-white/10 px-7 py-3.5 text-sm font-semibold text-ink-300">
              Pick at least one service
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
