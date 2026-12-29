import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, LayoutGrid, Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductTile } from '@/components/shop/ProductTile';
import { ShopFilters, type FilterValues } from '@/components/shop/ShopFilters';
import { Dialog } from '@/components/ui/Dialog';
import { useProducts } from '@/hooks/useProducts';
import { usePageMeta } from '@/hooks/usePageMeta';
import { buildListings, countByListingCategory, orderListings, SORT_OPTIONS } from '@/lib/listings';
import { ELECTRONICS_SUBCATEGORIES, PRODUCT_CATEGORIES } from '@/lib/types';
import { conditionRank, generationOf, trimRank } from '@/lib/variants';

const toCents = (value: string): number | null => {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
};

const unique = (values: (string | null | undefined)[]) => [...new Set(values.filter((v): v is string => Boolean(v)))];

export function ShopPage() {
  usePageMeta({
    title: 'Shop',
    description:
      'Quality electronics, tea and ceramics, textiles, home and kitchen goods, tools and beauty products, sourced through our global supplier network and shipped worldwide.',
  });
  const { products, loading, error, reload } = useProducts();
  const [params, setParams] = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);

  // Everything the shopper has chosen lives in the address bar, so Back and shared links work.
  const category = PRODUCT_CATEGORIES.find((c) => c === params.get('cat')) ?? null;
  const subcategory = category === 'Electronics' ? (ELECTRONICS_SUBCATEGORIES.find((s) => s === params.get('sub')) ?? null) : null;
  const isIphone = subcategory === 'iPhone';
  const query = params.get('q') ?? '';
  const sort = SORT_OPTIONS.find((o) => o.value === params.get('sort'))?.value ?? 'featured';
  const filters: FilterValues = {
    min: params.get('min') ?? '',
    max: params.get('max') ?? '',
    inStock: params.get('stock') === '1',
    condition: params.get('cond') ?? '',
    trim: isIphone ? (params.get('trim') ?? '') : '',
    generation: isIphone ? (params.get('gen') ?? '') : '',
  };

  const update = (patch: Record<string, string | null>) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        for (const [key, value] of Object.entries(patch)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: true },
    );

  const changeFilters = (patch: Partial<FilterValues>) => {
    const next: Record<string, string | null> = {};
    if ('min' in patch) next.min = patch.min || null;
    if ('max' in patch) next.max = patch.max || null;
    if ('inStock' in patch) next.stock = patch.inStock ? '1' : null;
    if ('condition' in patch) next.cond = patch.condition || null;
    if ('trim' in patch) next.trim = patch.trim || null;
    if ('generation' in patch) next.gen = patch.generation || null;
    update(next);
  };

  const chooseCategory = (value: string | null) => update({ cat: value, sub: null, cond: null, trim: null, gen: null });
  const chooseSubcategory = (value: string | null) => update({ sub: value, trim: null, gen: null });
  const clearFilters = () => update({ q: null, min: null, max: null, stock: null, cond: null, trim: null, gen: null });
  const clearEverything = () => update({ q: null, cat: null, sub: null, min: null, max: null, stock: null, cond: null, trim: null, gen: null });

  // Search narrows everything first; the category tiles then show where the matches are.
  const needle = query.trim().toLowerCase();
  const searchPool = useMemo(
    () =>
      needle
        ? products.filter((p) =>
            [p.name, p.description, p.category, p.subcategory, p.model, p.color, p.storage].filter(Boolean).join(' ').toLowerCase().includes(needle),
          )
        : products,
    [products, needle],
  );
  const searchListings = useMemo(() => buildListings(searchPool), [searchPool]);
  const tileCounts = useMemo(() => countByListingCategory(searchListings), [searchListings]);
  const allListingsCount = useMemo(() => buildListings(products).length, [products]);

  const categoryImages = useMemo(() => {
    const images: Record<string, string> = {};
    for (const listing of orderListings(buildListings(products), 'featured', false)) {
      const image = listing.kind === 'group' ? listing.group.image_url : listing.product.image_url;
      if (image && !images[listing.category]) images[listing.category] = image;
    }
    return images;
  }, [products]);

  const subcategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const listing of searchListings) {
      if (listing.category !== 'Electronics') continue;
      const sub = (listing.kind === 'group' ? listing.group.subcategory : listing.product.subcategory) || 'Other';
      counts[sub] = (counts[sub] ?? 0) + 1;
    }
    return counts;
  }, [searchListings]);

  const minCents = toCents(filters.min);
  const maxCents = toCents(filters.max);

  const listings = useMemo(() => {
    const filtered = searchPool.filter((p) => {
      if (category && p.category !== category) return false;
      if (subcategory && p.subcategory !== subcategory) return false;
      if (isIphone) {
        if (filters.trim && (p.trim_level ?? 'Standard') !== filters.trim) return false;
        if (filters.generation && generationOf(p) !== filters.generation) return false;
      }
      if (filters.condition && (p.condition ?? '') !== filters.condition) return false;
      if (minCents !== null && p.price_cents < minCents) return false;
      if (maxCents !== null && p.price_cents > maxCents) return false;
      if (filters.inStock && p.stock <= 0) return false;
      return true;
    });
    return orderListings(buildListings(filtered), sort, !category);
  }, [searchPool, category, subcategory, isIphone, filters.trim, filters.generation, filters.condition, filters.inStock, minCents, maxCents, sort]);

  // Options for the filters come from the products you actually have in the chosen area.
  const scope = useMemo(
    () => products.filter((p) => (!category || p.category === category) && (!subcategory || p.subcategory === subcategory)),
    [products, category, subcategory],
  );
  const conditions = useMemo(() => unique(scope.map((p) => p.condition)).sort((a, b) => conditionRank(a) - conditionRank(b)), [scope]);
  const phones = useMemo(() => products.filter((p) => p.subcategory === 'iPhone' && p.model), [products]);
  const trims = useMemo(() => (isIphone ? unique(phones.map((p) => p.trim_level ?? 'Standard')).sort((a, b) => trimRank(a) - trimRank(b)) : []), [isIphone, phones]);
  const generations = useMemo(
    () => (isIphone ? unique(phones.map((p) => generationOf(p))).sort((a, b) => b.localeCompare(a, undefined, { numeric: true })) : []),
    [isIphone, phones],
  );

  const activeFilters: { id: string; label: string; clear: () => void }[] = [];
  if (needle) activeFilters.push({ id: 'q', label: `Search: ${query.trim()}`, clear: () => update({ q: null }) });
  if (filters.min || filters.max) {
    const label = filters.min && filters.max ? `$${filters.min} to $${filters.max}` : filters.min ? `From $${filters.min}` : `Up to $${filters.max}`;
    activeFilters.push({ id: 'price', label, clear: () => update({ min: null, max: null }) });
  }
  if (filters.inStock) activeFilters.push({ id: 'stock', label: 'In stock', clear: () => update({ stock: null }) });
  if (filters.condition) activeFilters.push({ id: 'cond', label: filters.condition, clear: () => update({ cond: null }) });
  if (filters.trim) activeFilters.push({ id: 'trim', label: filters.trim, clear: () => update({ trim: null }) });
  if (filters.generation) activeFilters.push({ id: 'gen', label: filters.generation, clear: () => update({ gen: null }) });
  const filterCount = activeFilters.filter((f) => f.id !== 'q').length;

  const tileClass = (active: boolean) =>
    `group flex w-32 shrink-0 snap-start flex-col overflow-hidden rounded-xl border bg-white text-left transition sm:w-auto ${
      active ? 'border-ink-900 border-b-4 border-b-gold-400' : 'border-ink-100 hover:border-ink-300'
    }`;

  const chipClass = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-1.5 text-sm transition ${
      active ? 'border-ink-900 bg-ink-900 font-semibold text-white' : 'border-ink-200 bg-white text-ink-700 hover:border-ink-400'
    }`;

  const resultsReady = !error && !loading;

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-8 sm:pt-10">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-display text-4xl font-semibold sm:text-5xl">Shop</h1>
            <p className="mt-1 text-ink-500">
              {loading ? 'Loading the catalog' : `${allListingsCount} products in ${PRODUCT_CATEGORIES.length} categories, shipped worldwide`}
            </p>
          </div>
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => update({ q: event.target.value || null })}
              placeholder="Search phones, tea, fabrics, tools"
              aria-label="Search products"
              className="field rounded-full py-3 pl-12"
            />
          </div>
        </header>

        <nav aria-label="Categories" className="-mx-4 mt-8 flex scroll-pl-4 snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 lg:grid-cols-7 [&::-webkit-scrollbar]:hidden">
          <button type="button" onClick={() => chooseCategory(null)} aria-pressed={!category} className={tileClass(!category)}>
            <span className="flex h-20 items-center justify-center bg-ink-50/70 text-ink-400">
              <LayoutGrid className="h-8 w-8" />
            </span>
            <span className="p-3">
              <span className="block text-sm font-semibold text-ink-900">All products</span>
              <span className="block text-xs text-ink-500">{Object.values(tileCounts).reduce((a, b) => a + b, 0)} items</span>
            </span>
          </button>
          {PRODUCT_CATEGORIES.map((name) => {
            const active = category === name;
            return (
              <button key={name} type="button" onClick={() => chooseCategory(active ? null : name)} aria-pressed={active} className={tileClass(active)}>
                <span className="flex h-20 items-center justify-center bg-ink-50/70">
                  {categoryImages[name] ? (
                    <img src={categoryImages[name]} alt="" loading="lazy" className="h-full w-full object-contain p-2" />
                  ) : (
                    <LayoutGrid className="h-8 w-8 text-ink-300" />
                  )}
                </span>
                <span className="p-3">
                  <span className="block text-sm font-semibold leading-tight text-ink-900">{name}</span>
                  <span className="block text-xs text-ink-500">{tileCounts[name] ?? 0} items</span>
                </span>
              </button>
            );
          })}
        </nav>

        {category === 'Electronics' && (
          <div role="group" aria-label="Electronics type" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
            <button type="button" aria-pressed={!subcategory} onClick={() => chooseSubcategory(null)} className={chipClass(!subcategory)}>
              All electronics
            </button>
            {ELECTRONICS_SUBCATEGORIES.filter((name) => (subcategoryCounts[name] ?? 0) > 0 || subcategory === name).map((name) => (
              <button key={name} type="button" aria-pressed={subcategory === name} onClick={() => chooseSubcategory(name)} className={chipClass(subcategory === name)}>
                {name}
                <span className={`ml-1.5 text-xs ${subcategory === name ? 'text-ink-200' : 'text-ink-400'}`}>{subcategoryCounts[name] ?? 0}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="hidden lg:block" aria-label="Filters">
            <div className="sticky top-28 rounded-xl border border-ink-100 p-5">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-sans !text-base font-semibold">Filters</h2>
                {filterCount > 0 && (
                  <button type="button" onClick={clearFilters} className="text-sm font-semibold text-gold-700 hover:text-ink-900">
                    Clear all
                  </button>
                )}
              </div>
              <ShopFilters values={filters} onChange={changeFilters} conditions={conditions} trims={trims} generations={generations} />
            </div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-600" aria-live="polite">
                {resultsReady ? `${listings.length} ${listings.length === 1 ? 'product' : 'products'}` : '\u00A0'}
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSheetOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-ink-200 px-4 py-2 text-sm font-semibold text-ink-800 lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                  {filterCount > 0 && <span className="rounded-full bg-ink-900 px-1.5 text-xs text-white">{filterCount}</span>}
                </button>
                <label className="flex items-center gap-2 text-sm text-ink-600">
                  <span className="hidden sm:inline">Sort by</span>
                  <span className="sr-only sm:hidden">Sort by</span>
                  <select value={sort} onChange={(event) => update({ sort: event.target.value === 'featured' ? null : event.target.value })} className="field w-auto rounded-full py-2 pr-9 text-sm">
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {activeFilters.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {activeFilters.map((filter) => (
                  <li key={filter.id}>
                    <button
                      type="button"
                      onClick={filter.clear}
                      aria-label={`Remove filter: ${filter.label}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-ink-50 px-3 py-1 text-sm text-ink-800 transition hover:bg-ink-100"
                    >
                      {filter.label}
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5">
              {error && (
                <div className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-2xl bg-crimson-50 p-8 text-center">
                  <AlertTriangle className="h-8 w-8 text-crimson-600" />
                  <p className="text-crimson-700">{error}</p>
                  <button type="button" onClick={() => void reload()} className="rounded-lg bg-ink-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-700">
                    Try again
                  </button>
                </div>
              )}

              {!error && loading && (
                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: 8 }, (_, key) => (
                    <div key={key} className="space-y-3 rounded-xl border border-ink-100 p-3">
                      <div className="skeleton aspect-square rounded-lg" />
                      <div className="skeleton h-4 w-3/4 rounded-full" />
                      <div className="skeleton h-5 w-1/2 rounded-full" />
                    </div>
                  ))}
                </div>
              )}

              {resultsReady && products.length === 0 && (
                <div className="mx-auto max-w-md py-16 text-center">
                  <p className="text-2xl font-semibold text-ink-900">New products are on the way</p>
                  <p className="mt-2 text-ink-500">We are restocking the shop. Check back soon, or message us on WhatsApp to ask for something specific.</p>
                </div>
              )}

              {resultsReady && products.length > 0 && listings.length === 0 && (
                <div className="mx-auto max-w-md py-16 text-center">
                  <p className="text-2xl font-semibold text-ink-900">Nothing matches these filters</p>
                  <p className="mt-2 text-ink-500">Widen the price range, turn off the stock filter, or try a different search.</p>
                  <button type="button" onClick={clearEverything} className="mt-6 rounded-lg border border-ink-900 px-6 py-2.5 text-sm font-semibold text-ink-900 transition hover:bg-ink-900 hover:text-white">
                    Clear all filters
                  </button>
                </div>
              )}

              {resultsReady && listings.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                  {listings.map((listing) => (
                    <ProductTile key={listing.key} listing={listing} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={sheetOpen} onClose={() => setSheetOpen(false)} title="Filters" align="bottom">
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <ShopFilters values={filters} onChange={changeFilters} conditions={conditions} trims={trims} generations={generations} />
        </div>
        <footer className="flex gap-3 border-t border-ink-100 px-6 py-4">
          <button type="button" onClick={clearFilters} disabled={activeFilters.length === 0} className="rounded-lg border border-ink-200 px-5 py-3 text-sm font-semibold text-ink-800 disabled:text-ink-300">
            Clear all
          </button>
          <button type="button" onClick={() => setSheetOpen(false)} className="flex-1 rounded-lg bg-ink-900 px-5 py-3 text-sm font-semibold text-white">
            Show {listings.length} {listings.length === 1 ? 'product' : 'products'}
          </button>
        </footer>
      </Dialog>
    </div>
  );
}
