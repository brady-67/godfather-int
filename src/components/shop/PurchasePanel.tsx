import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ShoppingBag } from 'lucide-react';
import { DeliveryNotes } from '@/components/shop/ProductPageParts';
import { PriceBlock } from '@/components/shop/PriceBlock';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { useCart } from '@/contexts/CartContext';
import { COMPANY, whatsappLink } from '@/lib/company';
import { formatKes, formatPrice } from '@/lib/format';
import type { Product } from '@/lib/types';

interface PurchasePanelProps {
  /** The exact item that will go in the cart (for phones, the chosen storage, color and condition). */
  product: Product;
  title: string;
  /** One line under the title, such as "Excellent, Black, 256 GB". */
  summary?: string;
  /** Option pickers, rendered between the price and the buy button. */
  children?: ReactNode;
}

export function PurchasePanel({ product, title, summary, children }: PurchasePanelProps) {
  const { addItem, openCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [barVisible, setBarVisible] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);

  const soldOut = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const maxQuantity = Math.max(1, Math.min(99, product.stock));
  const previousCents = product.compare_at_cents && product.compare_at_cents > product.price_cents ? product.compare_at_cents : null;

  useEffect(() => setQuantity(1), [product.id]);

  // On phones, keep a buy bar on screen whenever the main button is out of view.
  useEffect(() => {
    const el = ctaRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setBarVisible(!entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleAdd = () => {
    addItem(product.id, Math.min(quantity, maxQuantity));
    openCart();
  };

  const question = `Hello ${COMPANY.name}, I have a question about ${title}${summary ? ` (${summary})` : ''}: ${window.location.href}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans !text-2xl font-bold leading-tight text-ink-900 sm:!text-3xl">{title}</h1>
        {summary && <p className="mt-1 text-sm text-ink-500">{summary}</p>}
      </div>

      <PriceBlock cents={product.price_cents} previousCents={previousCents} size="lg" />

      {children}

      <p className={`flex items-center gap-2 text-sm font-semibold ${soldOut ? 'text-crimson-600' : lowStock ? 'text-amber-700' : 'text-emerald-700'}`}>
        <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
        {soldOut ? 'Out of stock' : lowStock ? `Only ${product.stock} left` : 'In stock'}
      </p>

      <div ref={ctaRef} className="space-y-3">
        <div className="flex items-stretch gap-3">
          {!soldOut && (
            <QuantityStepper value={Math.min(quantity, maxQuantity)} max={maxQuantity} onChange={setQuantity} label={`Quantity for ${title}`} />
          )}
          <button
            type="button"
            onClick={handleAdd}
            disabled={soldOut}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-ink-900 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-ink-700 disabled:cursor-not-allowed disabled:bg-ink-100 disabled:text-ink-400"
          >
            <ShoppingBag className="h-5 w-5" />
            {soldOut ? 'Unavailable' : 'Add to cart'}
          </button>
        </div>
        <a
          href={whatsappLink(question)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-ink-200 px-6 py-3 text-sm font-semibold text-ink-900 transition hover:border-ink-900"
        >
          <WhatsAppIcon className="h-5 w-5 text-[#1fa855]" />
          {soldOut ? 'Ask about restocking on WhatsApp' : 'Ask about this on WhatsApp'}
        </a>
      </div>

      <DeliveryNotes product={product} />

      {barVisible && !soldOut && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-ink-100 bg-white/95 py-3 pl-4 pr-20 shadow-soft backdrop-blur lg:hidden">
          <div className="min-w-0">
            <p className="text-lg font-bold leading-tight tabular-nums text-ink-900">{formatPrice(product.price_cents, 'USD', false)}</p>
            <p className="text-xs tabular-nums text-ink-500">{formatKes(product.price_cents)}</p>
          </div>
          <button type="button" onClick={handleAdd} className="rounded-lg bg-ink-900 px-6 py-3 text-sm font-semibold text-white">
            Add to cart
          </button>
        </div>
      )}
    </div>
  );
}
