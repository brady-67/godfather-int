import { PRODUCT_CATEGORIES, type Product, type ProductCategory } from '@/lib/types';
import { groupModels, type ModelGroup } from '@/lib/variants';

// A "listing" is one tile in the shop: either a phone/laptop model that has several variants
// (storage, color, condition) or a plain product.
interface ListingBase {
  key: string;
  title: string;
  category: ProductCategory;
  /** Lowest price among the variants, in USD cents. */
  priceCents: number;
  inStock: boolean;
  /** Has a badge or a previous price, so it is worth surfacing first. */
  promo: boolean;
}

export type Listing =
  | (ListingBase & { kind: 'group'; group: ModelGroup })
  | (ListingBase & { kind: 'product'; product: Product });

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name A to Z' },
];

const hasPreviousPrice = (p: Product) => Boolean(p.compare_at_cents && p.compare_at_cents > p.price_cents);

export function buildListings(products: Product[]): Listing[] {
  const { groups, loose } = groupModels(products);
  const listings: Listing[] = [];
  for (const group of groups) {
    listings.push({
      kind: 'group',
      key: `g:${group.key}`,
      title: group.model,
      category: group.products[0].category,
      priceCents: group.fromCents,
      inStock: group.anyInStock,
      promo: group.compareAtCents !== null || group.products.some((p) => Boolean(p.badge)),
      group,
    });
  }
  for (const product of loose) {
    listings.push({
      kind: 'product',
      key: `p:${product.id}`,
      title: product.name,
      category: product.category,
      priceCents: product.price_cents,
      inStock: product.stock > 0,
      promo: Boolean(product.badge) || hasPreviousPrice(product),
      product,
    });
  }
  return listings;
}

const byTitle = (a: Listing, b: Listing) => a.title.localeCompare(b.title, undefined, { numeric: true });

function featuredCompare(a: Listing, b: Listing): number {
  const stock = Number(b.inStock) - Number(a.inStock);
  if (stock) return stock;
  const promo = Number(b.promo) - Number(a.promo);
  if (promo) return promo;
  // Newest model first for phones, A to Z for everything else.
  if (a.kind === 'group' && b.kind === 'group') return byTitle(b, a);
  return byTitle(a, b);
}

/**
 * Orders listings. "Featured" on a mixed list interleaves the categories, so one big category
 * (such as phones) cannot push every other kind of product off the first screen.
 */
export function orderListings(listings: Listing[], sort: SortKey, spreadCategories: boolean): Listing[] {
  const list = [...listings];
  switch (sort) {
    case 'price-asc':
      return list.sort((a, b) => a.priceCents - b.priceCents || byTitle(a, b));
    case 'price-desc':
      return list.sort((a, b) => b.priceCents - a.priceCents || byTitle(a, b));
    case 'name':
      return list.sort(byTitle);
    case 'featured':
    default: {
      if (!spreadCategories) return list.sort(featuredCompare);
      const lanes = PRODUCT_CATEGORIES.map((category) => list.filter((l) => l.category === category).sort(featuredCompare));
      const merged: Listing[] = [];
      for (let i = 0; lanes.some((lane) => i < lane.length); i += 1) {
        for (const lane of lanes) if (i < lane.length) merged.push(lane[i]);
      }
      return merged;
    }
  }
}

export function countByListingCategory(listings: Listing[]): Record<string, number> {
  return listings.reduce<Record<string, number>>((acc, l) => {
    acc[l.category] = (acc[l.category] ?? 0) + 1;
    return acc;
  }, {});
}
