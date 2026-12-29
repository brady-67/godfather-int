import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus } from 'lucide-react';
import { PriceBlock } from '@/components/shop/PriceBlock';
import { useCart } from '@/contexts/CartContext';
import type { Listing } from '@/lib/listings';
import { colorHex } from '@/lib/variants';

/** One product in the shop grid. Models with variants link to their page; plain products can be added straight away. */
export function ProductTile({ listing }: { listing: Listing }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1500);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const isGroup = listing.kind === 'group';
  const href = isGroup ? `/shop/m/${listing.group.slug}` : `/shop/p/${listing.product.slug}`;
  const image = isGroup ? listing.group.image_url : listing.product.image_url;
  const previousCents = isGroup
    ? listing.group.compareAtCents
    : listing.product.compare_at_cents && listing.product.compare_at_cents > listing.product.price_cents
      ? listing.product.compare_at_cents
      : null;
  const badge = isGroup ? (listing.group.compareAtCents ? 'Price drop' : null) : listing.product.badge;
  const badgeClass = isGroup ? 'bg-emerald-600 text-white' : 'bg-ink-900 text-white';

  const colors = isGroup ? listing.group.colors.slice(0, 5) : [];
  const extraColors = isGroup ? listing.group.colors.length - colors.length : 0;
  const meta = isGroup
    ? listing.group.storages.length > 1
      ? `${listing.group.storages.length} storage options`
      : listing.group.storages[0] ?? listing.group.subcategory
    : listing.category;

  const stock = isGroup ? null : listing.product.stock;
  const lowStock = stock !== null && stock > 0 && stock <= 5;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-ink-100 bg-white transition-colors hover:border-ink-300">
      <Link to={href} aria-label={`View ${listing.title}`} className="relative block bg-ink-50/70">
        <img
          src={image}
          alt=""
          loading="lazy"
          className={`aspect-square w-full object-contain p-5 ${listing.inStock ? '' : 'opacity-50 grayscale'}`}
        />
        {badge && (
          <span className={`absolute left-2 top-2 rounded-md px-2 py-0.5 text-xs font-semibold ${badgeClass}`}>{badge}</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="line-clamp-2 font-sans text-sm font-semibold leading-snug text-ink-900 sm:text-base">
          <Link to={href} className="hover:underline">
            {listing.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-xs text-ink-500">{meta}</p>

        {colors.length > 0 && (
          <div className="mt-2 flex items-center gap-1.5" aria-label="Available colors">
            {colors.map((name) => (
              <span key={name} title={name} className="h-3.5 w-3.5 rounded-full border border-ink-200" style={{ backgroundColor: colorHex(name) }} />
            ))}
            {extraColors > 0 && <span className="text-xs text-ink-500">+{extraColors}</span>}
          </div>
        )}

        <div className="mt-auto pt-3">
          {listing.inStock ? (
            <PriceBlock cents={listing.priceCents} previousCents={previousCents} prefix={isGroup ? 'From' : undefined} />
          ) : (
            <p className="text-sm font-semibold text-ink-500">Out of stock</p>
          )}
          {lowStock && <p className="mt-1 text-xs font-semibold text-amber-700">Only {stock} left</p>}

          {isGroup ? (
            <Link
              to={href}
              className="mt-3 flex w-full items-center justify-center rounded-lg border border-ink-200 px-3 py-2 text-sm font-semibold text-ink-900 transition hover:border-ink-900 hover:bg-ink-900 hover:text-white"
            >
              Choose options
            </Link>
          ) : (
            <button
              type="button"
              disabled={!listing.inStock}
              onClick={() => {
                addItem(listing.product.id);
                setJustAdded(true);
              }}
              className={`mt-3 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:bg-ink-100 disabled:text-ink-400 ${
                justAdded ? 'bg-emerald-600 text-white' : 'bg-ink-900 text-white hover:bg-ink-700'
              }`}
            >
              {justAdded ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {!listing.inStock ? 'Out of stock' : justAdded ? 'Added' : 'Add to cart'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
