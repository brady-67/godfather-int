import { useState, type FormEvent } from 'react';
import { Calculator, Plane, Plus, RotateCcw, Ship, ShoppingBag, ShoppingCart, Truck, X } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { usePageMeta } from '@/hooks/usePageMeta';
import { COMPANY, whatsappLink } from '@/lib/company';
import { formatKes, formatPrice } from '@/lib/format';
import {
  COUNTRIES,
  PACKAGE_CATEGORIES,
  SERVICE_OPTIONS,
  calculateQuote,
  inchesToCm,
  kgToLbs,
  lbsToKg,
  type ModeChoice,
  type PackageInput,
  type QuoteResult,
  type ServiceType,
  type UnitSystem,
} from '@/lib/pricing';

const MAX_PACKAGES = 10;

const SERVICE_ICONS: Record<ServiceType, typeof ShoppingCart> = {
  ship: ShoppingCart,
  buy: ShoppingBag,
  pickup: Truck,
};

interface PackageForm {
  id: number;
  category: string;
  cost: string;
  quantity: string;
  length: string;
  width: string;
  height: string;
  weight: string;
  insured: boolean;
}

interface Place {
  country: string;
  region: string;
  city: string;
}

interface LastRun {
  result: QuoteResult;
  unit: UnitSystem;
  service: ServiceType;
  mode: ModeChoice;
  from: Place;
  to: Place;
  packageCount: number;
}

const blankPackage = (id: number): PackageForm => ({
  id,
  category: '',
  cost: '',
  quantity: '1',
  length: '',
  width: '',
  height: '',
  weight: '',
  insured: true,
});

const blankPlace = (): Place => ({ country: '', region: '', city: '' });

const labelClass = 'block text-sm font-medium text-ink-700';
const sectionLabelClass = 'text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-400';

function PlacePicker({
  value,
  onChange,
  labels,
  idPrefix,
}: {
  value: Place;
  onChange: (next: Place) => void;
  labels: { country: string; region: string; city: string };
  idPrefix: string;
}) {
  const country = COUNTRIES.find((c) => c.name === value.country);
  const region = country?.regions.find((r) => r.name === value.region);

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="space-y-2">
        <label htmlFor={`${idPrefix}-country`} className={labelClass}>
          {labels.country} <span className="text-gold-700">*</span>
        </label>
        <select
          id={`${idPrefix}-country`}
          className="field"
          value={value.country}
          onChange={(event) => onChange({ country: event.target.value, region: '', city: '' })}
        >
          <option value="">Select country</option>
          {COUNTRIES.map((c) => (
            <option key={c.name}>{c.name}</option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <label htmlFor={`${idPrefix}-region`} className={labelClass}>
          {labels.region}
        </label>
        <select
          id={`${idPrefix}-region`}
          className="field disabled:bg-ink-50"
          value={value.region}
          disabled={!country}
          onChange={(event) => onChange({ ...value, region: event.target.value, city: '' })}
        >
          <option value="">Select state or county</option>
          {country?.regions.map((r) => (
            <option key={r.name}>{r.name}</option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <label htmlFor={`${idPrefix}-city`} className={labelClass}>
          {labels.city}
        </label>
        <select
          id={`${idPrefix}-city`}
          className="field disabled:bg-ink-50"
          value={value.city}
          disabled={!region}
          onChange={(event) => onChange({ ...value, city: event.target.value })}
        >
          <option value="">Select city</option>
          {region?.cities.map((city) => (
            <option key={city}>{city}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

function placeLabel(place: Place): string {
  return [place.city, place.region, place.country].filter(Boolean).join(', ');
}

export function PriceEstimatorPage() {
  usePageMeta({
    title: 'Price Estimator',
    description: `Estimate air and sea freight costs between China and Kenya with ${COMPANY.name}. Enter your package size and weight for an instant quote.`,
  });

  const [service, setService] = useState<ServiceType>('ship');
  const [mode, setMode] = useState<ModeChoice>('both');
  const [unit, setUnit] = useState<UnitSystem>('metric');
  const [from, setFrom] = useState<Place>(blankPlace);
  const [to, setTo] = useState<Place>(blankPlace);
  const [packages, setPackages] = useState<PackageForm[]>(() => [blankPackage(1)]);
  const [nextId, setNextId] = useState(2);
  const [errors, setErrors] = useState<string[]>([]);
  const [lastRun, setLastRun] = useState<LastRun | null>(null);

  const imperial = unit === 'imperial';
  const lengthUnit = imperial ? 'in' : 'cm';
  const weightUnit = imperial ? 'lbs' : 'kg';

  const updatePackage = (id: number, patch: Partial<PackageForm>) =>
    setPackages((list) => list.map((pkg) => (pkg.id === id ? { ...pkg, ...patch } : pkg)));

  const addPackage = () => {
    if (packages.length >= MAX_PACKAGES) return;
    setPackages((list) => [...list, blankPackage(nextId)]);
    setNextId((n) => n + 1);
  };

  const removePackage = (id: number) => setPackages((list) => list.filter((pkg) => pkg.id !== id));

  // Convert numbers already typed in when the person flips between metric and imperial.
  const switchUnit = (next: UnitSystem) => {
    if (next === unit) return;
    const convert = (value: string, fn: (n: number) => number) => {
      const n = Number.parseFloat(value);
      return Number.isFinite(n) ? String(Math.round(fn(n) * 100) / 100) : value;
    };
    const lengthFn = next === 'imperial' ? (cm: number) => cm / 2.54 : inchesToCm;
    const weightFn = next === 'imperial' ? kgToLbs : lbsToKg;
    setPackages((list) =>
      list.map((pkg) => ({
        ...pkg,
        length: convert(pkg.length, lengthFn),
        width: convert(pkg.width, lengthFn),
        height: convert(pkg.height, lengthFn),
        weight: convert(pkg.weight, weightFn),
      })),
    );
    setUnit(next);
    setLastRun(null);
  };

  const reset = () => {
    setService('ship');
    setMode('both');
    setUnit('metric');
    setFrom(blankPlace());
    setTo(blankPlace());
    setPackages([blankPackage(1)]);
    setNextId(2);
    setErrors([]);
    setLastRun(null);
  };

  const handleCalculate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problems: string[] = [];
    if (!from.country) problems.push('Choose the country you are shipping from.');
    if (!to.country) problems.push('Choose the country you are shipping to.');

    const parsed: PackageInput[] = [];
    packages.forEach((pkg, index) => {
      const prefix = packages.length > 1 ? `Package ${index + 1}: ` : '';
      const before = problems.length;
      const cost = Number.parseFloat(pkg.cost);
      const quantity = Number.parseInt(pkg.quantity, 10);
      const dims = [
        ['length', pkg.length],
        ['width', pkg.width],
        ['height', pkg.height],
        ['weight', pkg.weight],
      ].map(([name, raw]) => ({ name, value: Number.parseFloat(raw) }));

      if (!pkg.category) problems.push(`${prefix}choose a category.`);
      if (!Number.isFinite(cost) || cost < 0) problems.push(`${prefix}enter the package cost in USD.`);
      if (!Number.isInteger(quantity) || quantity < 1) problems.push(`${prefix}quantity must be at least 1.`);
      for (const dim of dims) {
        if (!Number.isFinite(dim.value) || dim.value <= 0) problems.push(`${prefix}enter a ${dim.name} greater than zero.`);
      }
      if (problems.length > before) return;

      const toCm = (n: number) => (imperial ? inchesToCm(n) : n);
      parsed.push({
        costUsd: cost,
        quantity,
        lengthCm: toCm(dims[0].value),
        widthCm: toCm(dims[1].value),
        heightCm: toCm(dims[2].value),
        weightKg: imperial ? lbsToKg(dims[3].value) : dims[3].value,
        insured: pkg.insured,
      });
    });

    setErrors(problems);
    if (problems.length > 0) return;

    setLastRun({
      result: calculateQuote(service, mode, parsed, from.country, to.country),
      unit,
      service,
      mode,
      from,
      to,
      packageCount: packages.length,
    });
  };

  const fmtWeight = (kg: number, system: UnitSystem) =>
    system === 'imperial' ? `${kgToLbs(kg).toFixed(1)} lbs` : `${kg.toFixed(1)} kg`;
  const usd = (amount: number) => formatPrice(Math.round(amount * 100), 'USD', false);
  const kes = (amount: number) => formatKes(Math.round(amount * 100));

  const quote = lastRun?.result.ok ? lastRun.result.quote : null;
  const cheapest = quote ? Math.min(...quote.options.map((o) => o.totalUsd)) : 0;

  const whatsappMessage = (() => {
    if (!lastRun || !quote) return '';
    const lines = [
      `Hello ${COMPANY.name}, I would like to confirm a quote from your price estimator.`,
      `Service: ${SERVICE_OPTIONS.find((s) => s.id === lastRun.service)?.label}`,
      `From: ${placeLabel(lastRun.from)}`,
      `To: ${placeLabel(lastRun.to)}`,
      `Packages: ${lastRun.packageCount}, actual weight ${fmtWeight(quote.actualKg, lastRun.unit)}`,
      ...quote.options.map((o) => `${o.mode === 'air' ? 'Air' : 'Sea'} freight estimate: ${usd(o.totalUsd)}`),
    ];
    return lines.join('\n');
  })();

  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <div className="max-w-2xl">
        <p className="eyebrow">Price estimator</p>
        <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">Estimate your shipping cost</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-600">
          Pick the option that fits your need, enter your package details and get an instant air or sea freight estimate.
        </p>
      </div>

      <form onSubmit={handleCalculate} noValidate className="mt-10">
        <div role="radiogroup" aria-label="Service type" className="grid gap-3 sm:grid-cols-3">
          {SERVICE_OPTIONS.map((option) => {
            const Icon = SERVICE_ICONS[option.id];
            const active = service === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setService(option.id);
                  setLastRun(null);
                }}
                className={`flex items-center gap-4 rounded-2xl border bg-white p-4 text-left text-sm font-semibold transition ${
                  active
                    ? 'border-gold-400 text-ink-900 shadow-gold ring-2 ring-gold-200'
                    : 'border-ink-100 text-ink-600 hover:border-gold-300'
                }`}
              >
                <Icon className={`h-6 w-6 shrink-0 ${active ? 'text-gold-700' : 'text-ink-400'}`} />
                {option.label}
              </button>
            );
          })}
        </div>

        <h2 className="mt-10 text-2xl font-semibold">Get a quote for</h2>
        <div role="radiogroup" aria-label="Freight type" className="mt-3 flex flex-wrap gap-x-8 gap-y-3 rounded-2xl border border-ink-100 bg-white px-5 py-4">
          {(
            [
              { id: 'both', label: 'Air and sea freight', Icon: null },
              { id: 'air', label: 'Air freight', Icon: Plane },
              { id: 'sea', label: 'Sea freight', Icon: Ship },
            ] as const
          ).map(({ id, label, Icon }) => (
            <label key={id} className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink-700">
              <input
                type="radio"
                name="mode"
                checked={mode === id}
                onChange={() => {
                  setMode(id);
                  setLastRun(null);
                }}
                className="h-4 w-4 accent-gold-500"
              />
              {Icon && <Icon className="h-4 w-4 text-ink-400" />}
              {label}
            </label>
          ))}
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
          <div className="space-y-8 rounded-3xl border border-ink-100 bg-white p-6 shadow-sm sm:p-8">
            <div>
              <h2 className="text-2xl font-semibold">Shipping details</h2>
              <div className="mt-5 space-y-5">
                <PlacePicker
                  idPrefix="from"
                  value={from}
                  onChange={(next) => {
                    setFrom(next);
                    setLastRun(null);
                  }}
                  labels={{ country: 'Shipping from', region: 'Pickup state or county', city: 'Pickup city' }}
                />
                <PlacePicker
                  idPrefix="to"
                  value={to}
                  onChange={(next) => {
                    setTo(next);
                    setLastRun(null);
                  }}
                  labels={{ country: 'Shipping to', region: 'State or county', city: 'City' }}
                />
              </div>
            </div>

            <div className="border-t border-ink-100 pt-8">
              <h2 className="text-2xl font-semibold">Package specifications</h2>
              <div role="radiogroup" aria-label="Units" className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
                {(
                  [
                    { id: 'metric', label: 'Metric (cm / kg)' },
                    { id: 'imperial', label: 'Imperial (inches / lbs)' },
                  ] as const
                ).map(({ id, label }) => (
                  <label key={id} className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink-700">
                    <input
                      type="radio"
                      name="unit"
                      checked={unit === id}
                      onChange={() => switchUnit(id)}
                      className="h-4 w-4 accent-gold-500"
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div className="mt-5 space-y-5">
                {packages.map((pkg, index) => (
                  <fieldset key={pkg.id} className="rounded-2xl border border-dashed border-gold-300 bg-gold-50/40 p-4 sm:p-5">
                    <legend className="sr-only">Package {index + 1}</legend>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">
                        Package {packages.length > 1 ? index + 1 : 'details'}
                      </p>
                      {packages.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removePackage(pkg.id)}
                          aria-label={`Remove package ${index + 1}`}
                          className="rounded-lg border border-ink-200 bg-white p-1.5 text-ink-500 transition hover:text-crimson-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      <div className="space-y-2">
                        <label htmlFor={`category-${pkg.id}`} className={labelClass}>
                          Category <span className="text-gold-700">*</span>
                        </label>
                        <select
                          id={`category-${pkg.id}`}
                          className="field"
                          value={pkg.category}
                          onChange={(event) => updatePackage(pkg.id, { category: event.target.value })}
                        >
                          <option value="">Select category</option>
                          {PACKAGE_CATEGORIES.map((category) => (
                            <option key={category}>{category}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label htmlFor={`cost-${pkg.id}`} className={labelClass}>
                          Cost per item (USD) <span className="text-gold-700">*</span>
                        </label>
                        <input
                          id={`cost-${pkg.id}`}
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="any"
                          placeholder="0"
                          className="field"
                          value={pkg.cost}
                          onChange={(event) => updatePackage(pkg.id, { cost: event.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor={`qty-${pkg.id}`} className={labelClass}>
                          Quantity <span className="text-gold-700">*</span>
                        </label>
                        <input
                          id={`qty-${pkg.id}`}
                          type="number"
                          inputMode="numeric"
                          min="1"
                          step="1"
                          className="field"
                          value={pkg.quantity}
                          onChange={(event) => updatePackage(pkg.id, { quantity: event.target.value })}
                        />
                      </div>
                    </div>

                    <p className={`${sectionLabelClass} mt-5`}>Dimensions and weight (per item)</p>
                    <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {(
                        [
                          { key: 'length', label: `Length (${lengthUnit})`, placeholder: 'Length' },
                          { key: 'width', label: `Width (${lengthUnit})`, placeholder: 'Width' },
                          { key: 'height', label: `Height (${lengthUnit})`, placeholder: 'Height' },
                          { key: 'weight', label: `Weight (${weightUnit})`, placeholder: imperial ? 'e.g. 5.5' : 'e.g. 2.5' },
                        ] as const
                      ).map((dim) => (
                        <div key={dim.key} className="space-y-2">
                          <label htmlFor={`${dim.key}-${pkg.id}`} className={labelClass}>
                            {dim.label} <span className="text-gold-700">*</span>
                          </label>
                          <input
                            id={`${dim.key}-${pkg.id}`}
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="any"
                            placeholder={dim.placeholder}
                            className="field"
                            value={pkg[dim.key]}
                            onChange={(event) => updatePackage(pkg.id, { [dim.key]: event.target.value })}
                          />
                        </div>
                      ))}
                    </div>

                    <p className={`${sectionLabelClass} mt-5`}>Insurance</p>
                    <div className="mt-2 flex gap-8">
                      {[
                        { value: true, label: 'Yes' },
                        { value: false, label: 'No' },
                      ].map((choice) => (
                        <label key={choice.label} className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink-700">
                          <input
                            type="radio"
                            name={`insured-${pkg.id}`}
                            checked={pkg.insured === choice.value}
                            onChange={() => updatePackage(pkg.id, { insured: choice.value })}
                            className="h-4 w-4 accent-gold-500"
                          />
                          {choice.label}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>

              {packages.length < MAX_PACKAGES && (
                <div className="mt-4 text-right">
                  <button
                    type="button"
                    onClick={addPackage}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700 transition hover:text-ink-900"
                  >
                    <Plus className="h-4 w-4" />
                    Add another package
                  </button>
                </div>
              )}
            </div>

            {errors.length > 0 && (
              <div role="alert" className="rounded-xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700">
                <p className="font-semibold">Please fix the following:</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5">
                  {errors.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-gold-500 hover:text-ink-900"
              >
                <Calculator className="h-4 w-4" />
                Calculate
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-8 py-3.5 text-sm font-semibold text-ink-700 transition hover:border-gold-400"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            </div>
          </div>

          <aside aria-live="polite" className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft lg:sticky lg:top-28">
            <div className="bg-ink-900 px-6 py-7 text-center text-white">
              <p className="text-sm font-semibold">
                {quote && quote.options.length > 1 ? 'Estimated cost, from' : 'Estimated total cost'}
              </p>
              <p className="mt-2 font-display text-5xl font-semibold text-gold-300">{quote ? usd(cheapest) : '$0.00'}</p>
              {quote && <p className="mt-1 text-sm text-ink-200">about {kes(cheapest)}</p>}
            </div>

            <div className="space-y-5 p-6 text-sm">
              {lastRun && !lastRun.result.ok && (
                <div className="rounded-xl bg-amber-50 px-4 py-3 text-amber-700">
                  {lastRun.result.reason === 'same-country'
                    ? 'Shipping from and to must be different countries.'
                    : 'We do not have an instant rate for this route yet. Message us and we will quote it by hand.'}
                </div>
              )}

              {quote && lastRun && (
                <>
                  <div className="space-y-2">
                    {quote.options.map((option) => (
                      <div key={option.mode} className="flex items-center justify-between rounded-xl bg-ink-50 px-4 py-3">
                        <span className="flex items-center gap-2 font-semibold text-ink-900">
                          {option.mode === 'air' ? <Plane className="h-4 w-4 text-gold-700" /> : <Ship className="h-4 w-4 text-gold-700" />}
                          {option.mode === 'air' ? 'Air freight' : 'Sea freight'}
                          <span className="font-normal text-ink-400">{option.days} days</span>
                        </span>
                        <span className="font-semibold text-ink-900">{usd(option.totalUsd)}</span>
                      </div>
                    ))}
                  </div>

                  <div>
                    <p className="mb-2 text-center text-xs font-semibold text-ink-500">Included in the quote above</p>
                    <dl className="divide-y divide-ink-100">
                      {[
                        { label: 'Actual weight', value: fmtWeight(quote.actualKg, lastRun.unit), show: true },
                        { label: 'Volumetric weight', value: fmtWeight(quote.volumetricKg, lastRun.unit), show: lastRun.mode !== 'sea' },
                        { label: 'Billed air weight', value: fmtWeight(quote.chargeableKg, lastRun.unit), show: lastRun.mode !== 'sea' },
                        { label: 'Billed sea volume', value: `${quote.chargeableCbm} CBM`, show: lastRun.mode !== 'air' },
                        { label: 'Insurance', value: usd(quote.insuranceUsd), show: quote.insuranceUsd > 0 },
                        {
                          label: lastRun.service === 'buy' ? 'Buying service fee' : 'Pickup fee',
                          value: usd(quote.serviceFeeUsd),
                          show: quote.serviceFeeUsd > 0,
                        },
                      ]
                        .filter((row) => row.show)
                        .map((row) => (
                          <div key={row.label} className="flex justify-between py-2">
                            <dt className="text-ink-600">{row.label}</dt>
                            <dd className="font-semibold text-ink-900">{row.value}</dd>
                          </div>
                        ))}
                    </dl>
                  </div>
                </>
              )}

              {!lastRun && (
                <p className="text-center text-ink-500">Fill in the details and press Calculate to see your estimate here.</p>
              )}

              {lastRun && (
                <a
                  href={whatsappLink(
                    quote
                      ? whatsappMessage
                      : `Hello ${COMPANY.name}, I need a shipping quote from ${placeLabel(lastRun.from)} to ${placeLabel(lastRun.to)}.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-sm font-semibold text-ink-900 transition hover:bg-gold-300"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  {quote ? 'Confirm this quote on WhatsApp' : 'Ask us for a quote'}
                </a>
              )}

              <p className="text-xs leading-relaxed text-ink-400">
                This is an estimate only. The final price is confirmed after your goods are weighed and measured at our hub.
              </p>
            </div>
          </aside>
        </div>
      </form>
    </section>
  );
}
