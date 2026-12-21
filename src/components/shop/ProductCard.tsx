import { useEffect, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { StockBadge } from '@/components/shop/StockBadge';
import { useCart } from '@/contexts/CartContext';
import { formatKsh } from '@/lib/format';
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
    <article className="liquid-card group flex h-full flex-col rounded-2xl border border-ink-100 bg-white p-3 shadow-sm">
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
          className={`aspect-[5/4] w-full object-contain p-1 transition duration-700 ease-out group-hover:scale-105 ${
            soldOut ? 'opacity-60' : ''
          }`}
        />
        {product.badge && (
          <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-800 shadow-sm">
            {product.badge}
          </span>
        )}
      </button>

      <div className="relative z-10 mt-3 flex flex-1 flex-col">
                <h3 className="line-clamp-2 min-h-[2.4em] text-base font-semibold leading-tight text-ink-900">{product.name}</h3>
        <div className="mt-2">
          <StockBadge product={product} />
        </div>

        <div className="mt-auto pt-3">
          <p className="font-display text-xl font-semibold text-ink-900">{formatKsh(product.price_cents)}</p>
          <button
            type="button"
            onClick={handleAdd}
            disabled={soldOut}
            className={`liquid-fill mt-2 flex w-full items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:bg-ink-200 disabled:text-ink-500 ${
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
