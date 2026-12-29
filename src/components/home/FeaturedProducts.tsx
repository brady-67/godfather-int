import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { ProductTile } from '@/components/shop/ProductTile';
import { Reveal } from '@/components/ui/Reveal';
import { useProducts } from '@/hooks/useProducts';
import { buildListings, orderListings } from '@/lib/listings';

export function FeaturedProducts() {
  const { products, loading, error, reload } = useProducts();

  // One standout from each category first, so the home page shows the range and not just phones.
  const featured = useMemo(() => orderListings(buildListings(products), 'featured', true).slice(0, 4), [products]);

  if (!loading && !error && featured.length === 0) return null;

  return (
    <section className="relative bg-ink-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <Reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-semibold leading-tight sm:text-5xl">From the shop</h2>
            <p className="mt-3 text-lg text-ink-600">Electronics, tea and ceramics, fabrics, tools and more, with live stock and prices in dollars and shillings.</p>
          </div>
          <Link
            to="/shop"
            className="group relative z-10 inline-flex items-center gap-2 self-start rounded-lg border border-ink-900 px-6 py-3 text-sm font-semibold text-ink-900 transition hover:bg-ink-900 hover:text-white md:self-auto"
          >
            Browse the full shop
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <div className="mt-10">
          {error && (
            <div className="flex flex-col items-center gap-4 rounded-2xl bg-crimson-50 p-8 text-center">
              <AlertTriangle className="h-7 w-7 text-crimson-600" />
              <p className="text-crimson-700">{error}</p>
              <button type="button" onClick={() => void reload()} className="rounded-lg bg-ink-900 px-6 py-2.5 text-sm font-semibold text-white">
                Try again
              </button>
            </div>
          )}

          {!error && loading && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {[0, 1, 2, 3].map((key) => (
                <div key={key} className="space-y-3 rounded-xl border border-ink-100 bg-white p-3">
                  <div className="skeleton aspect-square rounded-lg" />
                  <div className="skeleton h-4 w-3/4 rounded-full" />
                  <div className="skeleton h-5 w-1/2 rounded-full" />
                </div>
              ))}
            </div>
          )}

          {!error && !loading && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {featured.map((listing) => (
                <ProductTile key={listing.key} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
