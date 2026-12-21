import { useState } from 'react';
import { Lock, ShoppingBag } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { useCart } from '@/contexts/CartContext';
import { StockBadge } from '@/components/shop/StockBadge';
import { formatKsh } from '@/lib/format';
import { parseProductName, type ModelGroup } from '@/lib/models';

interface ProductDetailModalProps {
  group: ModelGroup | null;
  onClose: () => void;
}

export function ProductDetailModal({ group, onClose }: ProductDetailModalProps) {
  if (!group) return null;
  return <ProductDetailContent key={group.key} group={group} onClose={onClose} />;
}

function ProductDetailContent({ group, onClose }: { group: ModelGroup; onClose: () => void }) {
  const { addItem, openCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedId, setSelectedId] = useState(() => (group.variants.find((v) => v.stock > 0) ?? group.variants[0]).id);
  const product = group.variants.find((v) => v.id === selectedId) ?? group.variants[0];
  const maxQuantity = Math.max(1, Math.min(99, product.stock));
  const soldOut = product.stock <= 0;

  const handleAdd = () => {
    addItem(product.id, quantity);
    onClose();
    openCart();
  };

  return (
    <Dialog open onClose={onClose} title={group.model}>
      <div className="grid flex-1 gap-0 overflow-y-auto md:grid-cols-2">
        <div className="relative bg-ink-50">
          <img src={product.image_url} alt={product.name} className="h-full max-h-[420px] w-full object-contain p-3 md:max-h-none" />
          {product.badge && (
            <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-800 shadow-sm">
              {product.badge}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-5 p-6 sm:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">{product.category}</p>
            <p className="mt-3 font-display text-4xl font-semibold text-ink-900">{formatKsh(product.price_cents)}</p>
          </div>

          {group.variants.length > 1 && (
            <fieldset>
              <legend className="text-sm font-medium text-ink-700">Storage</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {group.variants.map((variant) => {
                  const active = variant.id === product.id;
                  const label = parseProductName(variant.name).storage ?? variant.name;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedId(variant.id);
                        setQuantity(1);
                      }}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                        active ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 bg-white text-ink-700 hover:border-gold-400'
                      } ${variant.stock <= 0 ? 'opacity-50' : ''}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          <p className="text-base leading-relaxed text-ink-600">{product.description}</p>

          <StockBadge product={product} />

          {!soldOut && (
            <div className="flex items-center justify-between gap-4 border-t border-ink-100 pt-5">
              <span className="text-sm font-medium text-ink-700">Quantity</span>
              <QuantityStepper
                value={Math.min(quantity, maxQuantity)}
                max={maxQuantity}
                onChange={setQuantity}
                label={`Quantity for ${product.name}`}
              />
            </div>
          )}

          <div className="mt-auto space-y-3 pt-2">
            <button
              type="button"
              onClick={handleAdd}
              disabled={soldOut}
              className="liquid-fill flex w-full items-center justify-center gap-2 rounded-full bg-ink-900 px-6 py-4 text-base font-semibold text-white disabled:cursor-not-allowed disabled:bg-ink-200 disabled:text-ink-500"
            >
              <span className="relative z-10 inline-flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                {soldOut ? 'Unavailable' : 'Add to cart'}
              </span>
            </button>
            <p className="flex items-center justify-center gap-2 text-xs text-ink-400">
              <Lock className="h-3.5 w-3.5" />
              Orders are placed through a secure checkout
            </p>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
