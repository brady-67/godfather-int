import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { useCart } from '@/contexts/CartContext';
import { formatKes, formatPrice } from '@/lib/format';
import { modelSlug, variantLabel } from '@/lib/variants';

export function CartDrawer() {
  const { isOpen, closeCart, items, subtotalCents, itemCount, setQuantity, removeItem, catalogLoading, catalogError, reloadCatalog } =
    useCart();

  return (
    <Dialog open={isOpen} onClose={closeCart} title={`Your cart (${itemCount})`} align="right">
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {catalogError && (
          <div className="mb-4 rounded-xl bg-crimson-50 p-4 text-sm text-crimson-700">
            <p>{catalogError}</p>
            <button type="button" onClick={() => void reloadCatalog()} className="mt-2 font-semibold underline">
              Try again
            </button>
          </div>
        )}

        {!catalogError && catalogLoading && items.length === 0 && (
          <div className="space-y-4">
            {[0, 1].map((key) => (
              <div key={key} className="skeleton h-24 rounded-xl" />
            ))}
          </div>
        )}

        {items.length === 0 && !catalogLoading && !catalogError && (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ink-50 text-ink-500">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <p className="text-xl font-semibold text-ink-900">Your cart is empty</p>
            <p className="max-w-xs text-sm text-ink-500">Add something from the shop and it will wait for you here.</p>
            <Link
              to="/shop"
              onClick={closeCart}
              className="mt-2 inline-flex items-center gap-2 rounded-lg bg-ink-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-ink-700"
            >
              Browse the shop
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        <ul className="divide-y divide-ink-100">
          {items.map(({ product, quantity, lineTotalCents }) => {
            const options = variantLabel(product);
            const href = product.model ? `/shop/m/${modelSlug(product.model)}` : `/shop/p/${product.slug}`;
            return (
              <li key={product.id} className="flex gap-4 py-4">
                <Link to={href} onClick={closeCart} className="shrink-0">
                  <img src={product.image_url} alt="" className="h-20 w-20 rounded-lg bg-ink-50/70 object-contain p-1.5" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link to={href} onClick={closeCart} className="line-clamp-2 text-sm font-semibold text-ink-900 hover:underline">
                        {product.name}
                      </Link>
                      {options && <p className="mt-0.5 text-xs text-ink-500">{options}</p>}
                      <p className="mt-0.5 text-xs tabular-nums text-ink-500">{formatPrice(product.price_cents, 'USD', false)} each</p>
                    </div>
                    <p className="text-sm font-bold tabular-nums text-ink-900">{formatPrice(lineTotalCents, 'USD', false)}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <QuantityStepper
                      value={quantity}
                      max={Math.max(1, Math.min(99, product.stock))}
                      onChange={(next) => setQuantity(product.id, next)}
                      label={`Quantity for ${product.name}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(product.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-ink-500 transition hover:text-crimson-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {items.length > 0 && (
        <footer className="space-y-4 border-t border-ink-100 bg-white px-5 py-5">
          <div className="flex items-end justify-between">
            <span className="text-sm text-ink-600">Subtotal</span>
            <span className="text-right">
              <span className="block text-2xl font-bold tabular-nums text-ink-900">{formatPrice(subtotalCents, 'USD', false)}</span>
              <span className="block text-xs tabular-nums text-ink-500">about {formatKes(subtotalCents, 10)}</span>
            </span>
          </div>
          <Link
            to="/checkout"
            onClick={closeCart}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-ink-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-ink-700"
          >
            Go to checkout
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button type="button" onClick={closeCart} className="w-full text-center text-sm font-semibold text-ink-600 hover:text-ink-900">
            Keep shopping
          </button>
        </footer>
      )}
    </Dialog>
  );
}
