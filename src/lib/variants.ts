import type { Product } from '@/lib/types';

const COLOR_HEX: Record<string, string> = {
  black: '#1f2023', 'space black': '#2e2e30', midnight: '#232a31', graphite: '#54524f', 'space gray': '#6e6e73',
  'space grey': '#6e6e73', gray: '#8a8a8e', grey: '#8a8a8e', white: '#f5f5f7', starlight: '#f0e4d3', silver: '#e3e4e6',
  'cloud white': '#f5f5f0', gold: '#f4e8ce', 'light gold': '#e4d4b5', 'rose gold': '#e6c7c2', pink: '#fad4d8',
  red: '#d6283b', '(product)red': '#d6283b', orange: '#e8873b', 'cosmic orange': '#e07a3f', yellow: '#f9e479',
  green: '#a9c7ae', 'alpine green': '#576856', sage: '#b8c4a8', teal: '#b0d4d2', blue: '#9bb5ce', 'sierra blue': '#a7c1d9',
  'sky blue': '#c2d9ea', 'mist blue': '#c4d3e0', ultramarine: '#9aadf6', 'deep blue': '#2b3a55', purple: '#d1cdda',
  'deep purple': '#594f63', lavender: '#cdb8e0', 'black titanium': '#3b3b3d', 'white titanium': '#f2f1ed',
  'blue titanium': '#2f4452', 'natural titanium': '#bfb5a6', 'desert titanium': '#bfa48f',
};

export function colorHex(name: string | null | undefined): string {
  return COLOR_HEX[(name ?? '').trim().toLowerCase()] ?? '#d4d4d8';
}

export function storageGb(value: string | null | undefined): number {
  const match = /([\d.]+)\s*(tb|gb)/i.exec(value ?? '');
  if (!match) return 0;
  return Number(match[1]) * (match[2].toLowerCase() === 'tb' ? 1024 : 1);
}

const CONDITION_ORDER = ['New', 'Excellent', 'Good', 'Fair'];
export const conditionRank = (condition: string | null | undefined) => {
  const index = CONDITION_ORDER.indexOf(condition ?? '');
  return index === -1 ? 99 : index;
};

export const TRIM_ORDER = ['Standard', 'Plus', 'Pro', 'Pro Max', 'Air', 'e'];
export const trimRank = (trim: string | null | undefined) => {
  const index = TRIM_ORDER.indexOf(trim ?? 'Standard');
  return index === -1 ? 99 : index;
};

/** "iPhone 16 Pro" -> "iPhone 16", so Standard / Plus / Pro / Pro Max of one generation can be linked. */
export function generationOf(product: Pick<Product, 'model'>): string {
  const model = product.model ?? '';
  for (const suffix of ['Pro Max', 'Pro', 'Plus']) {
    if (model.endsWith(` ${suffix}`)) return model.slice(0, -(suffix.length + 1));
  }
  return model;
}

/** "256 GB, Black, Excellent" for variant products; empty for plain ones. */
export function variantLabel(product: Pick<Product, 'storage' | 'color' | 'condition'>): string {
  return [product.storage, product.color, product.condition].filter(Boolean).join(', ');
}

const uniq = <T,>(values: (T | null | undefined)[]): T[] => [...new Set(values.filter((v): v is T => v != null && v !== ('' as unknown as T)))];

export function modelSlug(model: string): string {
  return model
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface ModelGroup {
  key: string;
  slug: string;
  model: string;
  subcategory: string;
  trim: string | null;
  image_url: string;
  products: Product[];
  fromCents: number;
  compareAtCents: number | null;
  subtitle: string;
  storages: string[];
  colors: string[];
  anyInStock: boolean;
}

/** Products with a model set are grouped into one card per model; everything else stays a normal product. */
export function groupModels(products: Product[]): { groups: ModelGroup[]; loose: Product[] } {
  const map = new Map<string, Product[]>();
  const loose: Product[] = [];
  for (const product of products) {
    if (product.model && product.model.trim()) {
      const key = `${product.subcategory ?? ''}|${product.model}`;
      const list = map.get(key) ?? [];
      list.push(product);
      map.set(key, list);
    } else {
      loose.push(product);
    }
  }
  const groups: ModelGroup[] = [];
  for (const [key, list] of map) {
    const inStock = list.filter((p) => p.stock > 0);
    const pool = inStock.length ? inStock : list;
    const cheapest = [...pool].sort((a, b) => a.price_cents - b.price_cents)[0];
    groups.push({
      key,
      slug: modelSlug(list[0].model as string),
      model: list[0].model as string,
      subcategory: list[0].subcategory ?? '',
      trim: list[0].trim_level ?? null,
      image_url: cheapest.image_url,
      products: list,
      fromCents: cheapest.price_cents,
      compareAtCents: cheapest.compare_at_cents && cheapest.compare_at_cents > cheapest.price_cents ? cheapest.compare_at_cents : null,
      subtitle: [cheapest.condition, cheapest.color, cheapest.storage].filter(Boolean).join(' · '),
      storages: uniq(list.map((p) => p.storage)).sort((a, b) => storageGb(a) - storageGb(b)),
      colors: uniq(list.map((p) => p.color)),
      anyInStock: inStock.length > 0,
    });
  }
  return { groups, loose };
}

/** Suggestions for the admin form (storage and colors differ per model). Always double-check against the real device. */
export const IPHONE_SPECS: Record<string, { trim: string; storages: string[]; colors: string[] }> = {
  'iPhone 13': { trim: 'Standard', storages: ['128 GB', '256 GB', '512 GB'], colors: ['Midnight', 'Starlight', 'Blue', 'Pink', '(PRODUCT)RED', 'Green'] },
  'iPhone 13 Pro': { trim: 'Pro', storages: ['128 GB', '256 GB', '512 GB', '1 TB'], colors: ['Graphite', 'Gold', 'Silver', 'Sierra Blue', 'Alpine Green'] },
  'iPhone 13 Pro Max': { trim: 'Pro Max', storages: ['128 GB', '256 GB', '512 GB', '1 TB'], colors: ['Graphite', 'Gold', 'Silver', 'Sierra Blue', 'Alpine Green'] },
  'iPhone 14': { trim: 'Standard', storages: ['128 GB', '256 GB', '512 GB'], colors: ['Midnight', 'Starlight', 'Purple', 'Blue', '(PRODUCT)RED', 'Yellow'] },
  'iPhone 14 Plus': { trim: 'Plus', storages: ['128 GB', '256 GB', '512 GB'], colors: ['Midnight', 'Starlight', 'Purple', 'Blue', '(PRODUCT)RED', 'Yellow'] },
  'iPhone 14 Pro': { trim: 'Pro', storages: ['128 GB', '256 GB', '512 GB', '1 TB'], colors: ['Space Black', 'Silver', 'Gold', 'Deep Purple'] },
  'iPhone 14 Pro Max': { trim: 'Pro Max', storages: ['128 GB', '256 GB', '512 GB', '1 TB'], colors: ['Space Black', 'Silver', 'Gold', 'Deep Purple'] },
  'iPhone 15': { trim: 'Standard', storages: ['128 GB', '256 GB', '512 GB'], colors: ['Black', 'Blue', 'Green', 'Yellow', 'Pink'] },
  'iPhone 15 Plus': { trim: 'Plus', storages: ['128 GB', '256 GB', '512 GB'], colors: ['Black', 'Blue', 'Green', 'Yellow', 'Pink'] },
  'iPhone 15 Pro': { trim: 'Pro', storages: ['128 GB', '256 GB', '512 GB', '1 TB'], colors: ['Black Titanium', 'White Titanium', 'Blue Titanium', 'Natural Titanium'] },
  'iPhone 15 Pro Max': { trim: 'Pro Max', storages: ['256 GB', '512 GB', '1 TB'], colors: ['Black Titanium', 'White Titanium', 'Blue Titanium', 'Natural Titanium'] },
  'iPhone 16': { trim: 'Standard', storages: ['128 GB', '256 GB', '512 GB'], colors: ['Black', 'White', 'Pink', 'Teal', 'Ultramarine'] },
  'iPhone 16 Plus': { trim: 'Plus', storages: ['128 GB', '256 GB', '512 GB'], colors: ['Black', 'White', 'Pink', 'Teal', 'Ultramarine'] },
  'iPhone 16 Pro': { trim: 'Pro', storages: ['128 GB', '256 GB', '512 GB', '1 TB'], colors: ['Black Titanium', 'White Titanium', 'Natural Titanium', 'Desert Titanium'] },
  'iPhone 16 Pro Max': { trim: 'Pro Max', storages: ['256 GB', '512 GB', '1 TB'], colors: ['Black Titanium', 'White Titanium', 'Natural Titanium', 'Desert Titanium'] },
  'iPhone 16e': { trim: 'e', storages: ['128 GB', '256 GB', '512 GB'], colors: ['Black', 'White'] },
  'iPhone 17': { trim: 'Standard', storages: ['256 GB', '512 GB'], colors: ['Black', 'White', 'Mist Blue', 'Sage', 'Lavender'] },
  'iPhone Air': { trim: 'Air', storages: ['256 GB', '512 GB', '1 TB'], colors: ['Space Black', 'Cloud White', 'Light Gold', 'Sky Blue'] },
  'iPhone 17 Pro': { trim: 'Pro', storages: ['256 GB', '512 GB', '1 TB'], colors: ['Silver', 'Cosmic Orange', 'Deep Blue'] },
  'iPhone 17 Pro Max': { trim: 'Pro Max', storages: ['256 GB', '512 GB', '1 TB', '2 TB'], colors: ['Silver', 'Cosmic Orange', 'Deep Blue'] },
};

export const SUGGESTED_STORAGES = ['64 GB', '128 GB', '256 GB', '512 GB', '1 TB', '2 TB'];
