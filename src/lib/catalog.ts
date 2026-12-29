import type { Product, ProductCategory } from '@/lib/types';
import { supabase } from '@/lib/supabase';

const BASE_COLUMNS = 'id, slug, name, category, description, price_cents, stock, image_url, badge';
const VARIANT_COLUMNS = `${BASE_COLUMNS}, subcategory, model, trim_level, storage, color, condition`;

export async function fetchProducts(): Promise<Product[]> {
  const withVariants = await supabase.from('products').select(VARIANT_COLUMNS).order('name', { ascending: true });
  if (!withVariants.error) return (withVariants.data ?? []) as unknown as Product[];

  // The variant columns do not exist until the electronics migration is run; keep the shop working.
  const base = await supabase.from('products').select(BASE_COLUMNS).order('name', { ascending: true });
  if (base.error) {
    throw new Error('We could not load the shop right now. Please try again.');
  }
  return (base.data ?? []) as unknown as Product[];
}

export function countByCategory(products: Product[]): Record<string, number> {
  return products.reduce<Record<string, number>>((acc, product) => {
    acc[product.category] = (acc[product.category] ?? 0) + 1;
    return acc;
  }, {});
}

export type CategoryFilter = ProductCategory | 'All';
