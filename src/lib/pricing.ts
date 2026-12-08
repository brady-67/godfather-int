// Price estimator settings and maths.
//
// IMPORTANT: every number in RATES and ROUTES below is a PLACEHOLDER so the page works
// out of the box. Replace them with your real tariff before you publish the page.
// All money is in USD. The page shows KES alongside using USD_TO_KES from format.ts.

export type ServiceType = 'ship' | 'buy' | 'pickup';
export type ModeChoice = 'both' | 'air' | 'sea';
export type UnitSystem = 'metric' | 'imperial';

export const SERVICE_OPTIONS: { id: ServiceType; label: string }[] = [
  { id: 'ship', label: 'I am shopping online myself or shipping my own package to you' },
  { id: 'buy', label: 'I need you to buy the goods for me' },
  { id: 'pickup', label: 'Collect my package from one country and ship it to another' },
];

export const PACKAGE_CATEGORIES = [
  'General goods',
  'Clothing and shoes',
  'Electronics and accessories',
  'Home and kitchen',
  'Beauty and personal care',
  'Machinery and spare parts',
  'Other',
];

export interface Region {
  name: string;
  cities: string[];
}

export interface Country {
  name: string;
  regions: Region[];
}

// Add countries, regions and cities here and they appear in the dropdowns automatically.
export const COUNTRIES: Country[] = [
  {
    name: 'China',
    regions: [
      { name: 'Guangdong', cities: ['Guangzhou', 'Shenzhen', 'Foshan', 'Dongguan'] },
      { name: 'Zhejiang', cities: ['Yiwu', 'Hangzhou', 'Ningbo'] },
      { name: 'Shanghai', cities: ['Shanghai'] },
    ],
  },
  {
    name: 'Kenya',
    regions: [
      { name: 'Nairobi County', cities: ['Nairobi'] },
      { name: 'Mombasa County', cities: ['Mombasa'] },
      { name: 'Kisumu County', cities: ['Kisumu'] },
    ],
  },
];

export const RATES = {
  /** Air freight: length x width x height in cm, divided by this, gives volumetric kg. */
  volumetricDivisorAir: 6000,
  /** Sea freight is billed on the larger of real volume (CBM) or weight / this many kg per CBM. */
  seaKgPerCbm: 500,
  /** Smallest billable amounts for one shipment. */
  minAirKg: 1,
  minSeaCbm: 0.05,
  /** Insurance as a share of declared value, for packages where insurance is ticked. */
  insuranceRate: 0.02,
  /** Buy-for-me service fee: share of goods value, with a minimum. */
  buyForMeRate: 0.05,
  buyForMeMinUsd: 5,
  /** Flat fee for collecting a package from a supplier or address. */
  pickupFeeUsd: 15,
};

export interface RouteRate {
  airPerKgUsd: number;
  seaPerCbmUsd: number;
  airDays: string;
  seaDays: string;
}

// Key format: "<from country>><to country>". A route that is missing here gets
// a "contact us for a quote" message instead of a price.
export const ROUTES: Record<string, RouteRate> = {
  'China>Kenya': { airPerKgUsd: 9, seaPerCbmUsd: 320, airDays: 'about 7', seaDays: '30 to 45' },
  'Kenya>China': { airPerKgUsd: 11, seaPerCbmUsd: 380, airDays: '7 to 10', seaDays: '35 to 50' },
};

const routeKey = (from: string, to: string) => `${from}>${to}`;

export const inchesToCm = (inches: number) => inches * 2.54;
export const lbsToKg = (lbs: number) => lbs * 0.45359237;
export const kgToLbs = (kg: number) => kg / 0.45359237;

const round2 = (n: number) => Math.round(n * 100) / 100;

export interface PackageInput {
  /** Value of one item in USD. */
  costUsd: number;
  quantity: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  /** Weight of one item in kg. */
  weightKg: number;
  insured: boolean;
}

export interface FreightOption {
  mode: 'air' | 'sea';
  freightUsd: number;
  totalUsd: number;
  days: string;
}

export interface Quote {
  actualKg: number;
  volumetricKg: number;
  /** Air billable weight: the larger of actual and volumetric, never below the minimum. */
  chargeableKg: number;
  /** Sea billable volume in CBM. */
  chargeableCbm: number;
  declaredValueUsd: number;
  insuranceUsd: number;
  serviceFeeUsd: number;
  options: FreightOption[];
}

export type QuoteResult = { ok: true; quote: Quote } | { ok: false; reason: 'no-route' | 'same-country' };

export function calculateQuote(
  service: ServiceType,
  mode: ModeChoice,
  packages: PackageInput[],
  fromCountry: string,
  toCountry: string,
): QuoteResult {
  if (fromCountry === toCountry) return { ok: false, reason: 'same-country' };
  const route = ROUTES[routeKey(fromCountry, toCountry)];
  if (!route) return { ok: false, reason: 'no-route' };

  let actualKg = 0;
  let volumetricKg = 0;
  let cbm = 0;
  let declaredValueUsd = 0;
  let insuredValueUsd = 0;

  for (const pkg of packages) {
    const volumeCm3 = pkg.lengthCm * pkg.widthCm * pkg.heightCm;
    actualKg += pkg.weightKg * pkg.quantity;
    volumetricKg += (volumeCm3 / RATES.volumetricDivisorAir) * pkg.quantity;
    cbm += (volumeCm3 / 1_000_000) * pkg.quantity;
    const value = pkg.costUsd * pkg.quantity;
    declaredValueUsd += value;
    if (pkg.insured) insuredValueUsd += value;
  }

  const chargeableKg = Math.max(actualKg, volumetricKg, RATES.minAirKg);
  const chargeableCbm = Math.max(cbm, actualKg / RATES.seaKgPerCbm, RATES.minSeaCbm);

  const insuranceUsd = round2(insuredValueUsd * RATES.insuranceRate);
  let serviceFeeUsd = 0;
  if (service === 'buy') serviceFeeUsd = Math.max(round2(declaredValueUsd * RATES.buyForMeRate), RATES.buyForMeMinUsd);
  if (service === 'pickup') serviceFeeUsd = RATES.pickupFeeUsd;
  const extras = insuranceUsd + serviceFeeUsd;

  const options: FreightOption[] = [];
  if (mode === 'both' || mode === 'air') {
    const freightUsd = round2(chargeableKg * route.airPerKgUsd);
    options.push({ mode: 'air', freightUsd, totalUsd: round2(freightUsd + extras), days: route.airDays });
  }
  if (mode === 'both' || mode === 'sea') {
    const freightUsd = round2(chargeableCbm * route.seaPerCbmUsd);
    options.push({ mode: 'sea', freightUsd, totalUsd: round2(freightUsd + extras), days: route.seaDays });
  }

  return {
    ok: true,
    quote: {
      actualKg: round2(actualKg),
      volumetricKg: round2(volumetricKg),
      chargeableKg: round2(chargeableKg),
      chargeableCbm: Math.round(chargeableCbm * 1000) / 1000,
      declaredValueUsd: round2(declaredValueUsd),
      insuranceUsd,
      serviceFeeUsd,
      options,
    },
  };
}
