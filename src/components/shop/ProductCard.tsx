import { useEffect, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { StockBadge } from '@/components/shop/StockBadge';
import { useCart } from '@/contexts/CartContext';
import { formatKes, formatPrice } from '@/lib/format';
import type { Product } from '@/lib/types';

interface ProductCardProps {
  product: Product;
  onOpen: (product: Product) => void;
}

export function ProductCard({ product, onOpen }: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const soldOut = product.stock <= 0;

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1500);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const handleAdd = () => {
    addItem(product.id);
    setJustAdded(true);
  };

  return (
    <article className="liquid-card group flex h-full flex-col rounded-3xl border border-ink-100 bg-white p-4 shadow-sm">
      <button
        type="button"
        onClick={() => onOpen(product)}
        aria-label={`View details for ${product.name}`}
        className="relative z-10 block w-full shrink-0 overflow-hidden rounded-2xl bg-ink-50 text-left"
      >
        {/* Fixed ratio + object-contain: every card image is the same size and never cropped */}
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          className={`aspect-[4/3] w-full object-contain p-2 transition duration-700 ease-out group-hover:scale-105 ${
            soldOut ? 'opacity-60' : ''
          }`}
        />
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-800 shadow-sm">
            {product.badge}
          </span>
        )}
      </button>

      <div className="relative z-10 mt-5 flex flex-1 flex-col">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">{product.category}</p>
        <h3 className="mt-2 line-clamp-2 min-h-[2.3em] text-2xl font-semibold leading-tight text-ink-900">{product.name}</h3>
        <p className="mt-2 line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed text-ink-500">{product.description}</p>

        <div className="mt-4">
          <StockBadge product={product} />
        </div>

        <div className="mt-auto pt-5">
          <p className="flex flex-wrap items-baseline gap-x-2 text-ink-900">
            <span className="font-display text-3xl font-semibold">{formatPrice(product.price_cents, 'USD', false)}</span>
            <span className="text-sm font-semibold text-ink-600">/ {formatKes(product.price_cents)}</span>
          </p>
          <button
            type="button"
            onClick={handleAdd}
            disabled={soldOut}
            className={`liquid-fill mt-3 flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:bg-ink-200 disabled:text-ink-500 ${
              justAdded ? 'bg-gold-400 text-ink-900' : 'bg-ink-900 text-white'
            }`}
          >
            <span className="relative z-10 inline-flex items-center gap-2">
              {justAdded ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {soldOut ? 'Out of stock' : justAdded ? 'Added' : 'Add to cart'}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
