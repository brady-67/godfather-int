import type { Product } from '@/lib/types';

// Where each product ships from and how long it takes.
// Edit this file to change the delivery line shown on every product.
// Priority: bySlug > byCategory > DEFAULT_SHIPPING.
interface ShippingInfo {
  from: 'Guangzhou' | 'Nairobi';
  days: string;
}

const DEFAULT_SHIPPING: ShippingInfo = { from: 'Guangzhou', days: '3-5' };

const SHIPPING_BY_CATEGORY: Partial<Record<Product['category'], ShippingInfo>> = {
  // Example: 'Tea & Ceramics': { from: 'Nairobi', days: '1-2' },
};

const SHIPPING_BY_SLUG: Record<string, ShippingInfo> = {
  // Example: 'my-product-slug': { from: 'Nairobi', days: '1-2' },
};

export function getShippingLabel(product: Pick<Product, 'slug' | 'category'>): string {
  const info = SHIPPING_BY_SLUG[product.slug] ?? SHIPPING_BY_CATEGORY[product.category] ?? DEFAULT_SHIPPING;
  return `Ships in ${info.days} days from ${info.from}`;
}
