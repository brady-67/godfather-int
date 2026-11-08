import { Truck } from 'lucide-react';
import { getShippingLabel } from '@/lib/shipping';
import type { Product } from '@/lib/types';

export function StockBadge({ product }: { product: Product }) {
  const soldOut = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  const pill = soldOut
    ? { text: 'Out of stock', cls: 'bg-crimson-50 text-crimson-700' }
    : lowStock
      ? { text: `In stock - only ${product.stock} left`, cls: 'bg-amber-50 text-amber-700' }
      : { text: 'In stock', cls: 'bg-emerald-50 text-emerald-700' };

  return (
    <div className="space-y-1.5">
      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${pill.cls}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
        {pill.text}
      </span>
      <p className="flex items-start gap-1.5 text-xs leading-snug text-ink-500">
        <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-700" aria-hidden="true" />
        {soldOut ? 'Ask us on WhatsApp about restocking' : getShippingLabel(product)}
      </p>
    </div>
  );
}
