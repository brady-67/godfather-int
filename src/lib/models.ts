import type { Product } from '@/lib/types';

/** One shop listing: a device model with all its storage options (each option is a product row). */
export interface ModelGroup {
  key: string;
  model: string;
  series: string;
  variants: Product[];
  image_url: string;
  badge: string | null;
  minPriceCents: number;
  storages: string[];
  inStock: boolean;
}

const STORAGE_SUFFIX = /\s+(\d+\s?(?:GB|TB))\s*$/i;

export function parseProductName(name: string): { model: string; storage: string | null } {
  const match = name.match(STORAGE_SUFFIX);
  if (!match) return { model: name.trim(), storage: null };
  return { model: name.replace(STORAGE_SUFFIX, '').trim(), storage: match[1].replace(/\s/g, '').toUpperCase() };
}

/** "iPhone 14 Pro Max" -> "iPhone 14 Series", "iPhone XR (18 Pro)" -> "iPhone XR". Other names are their own series. */
export function seriesOf(model: string): string {
  const iphone = model.match(/^iPhone\s+(XR|XS|X|SE|\d+)/i);
  if (!iphone) return model;
  const gen = iphone[1].toUpperCase();
  return /^\d+$/.test(gen) ? `iPhone ${gen} Series` : `iPhone ${gen}`;
}

function seriesRank(series: string): number {
  const num = series.match(/(\d+)/);
  if (num) return Number(num[1]);
  return series.includes('XR') ? 10 : 0;
}

export function compareSeries(a: string, b: string): number {
  return seriesRank(a) - seriesRank(b) || a.localeCompare(b);
}

export function storageSize(storage: string | null): number {
  if (!storage) return 0;
  const n = parseInt(storage, 10);
  return /TB/i.test(storage) ? n * 1024 : n;
}

export function groupByModel(products: Product[]): ModelGroup[] {
  const map = new Map<string, Product[]>();
  for (const product of products) {
    const { model } = parseProductName(product.name);
    const list = map.get(model);
    if (list) list.push(product);
    else map.set(model, [product]);
  }

  return [...map.entries()].map(([model, items]) => {
    const variants = [...items].sort(
      (a, b) =>
        storageSize(parseProductName(a.name).storage) - storageSize(parseProductName(b.name).storage) ||
        a.price_cents - b.price_cents,
    );
    const first = variants.find((v) => v.stock > 0) ?? variants[0];
    return {
      key: model,
      model,
      series: seriesOf(model),
      variants,
      image_url: first.image_url,
      badge: variants.find((v) => v.badge)?.badge ?? null,
      minPriceCents: Math.min(...variants.map((v) => v.price_cents)),
      storages: variants.map((v) => parseProductName(v.name).storage).filter((s): s is string => Boolean(s)),
      inStock: variants.some((v) => v.stock > 0),
    };
  });
}
