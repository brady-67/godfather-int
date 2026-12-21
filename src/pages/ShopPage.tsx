import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ChevronDown, ChevronRight, Globe2, MessageCircle, Search, Tag } from 'lucide-react';
import { ModelCard } from '@/components/shop/ModelCard';
import { ProductDetailModal } from '@/components/shop/ProductDetailModal';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useProducts } from '@/hooks/useProducts';
import { USD_TO_KES } from '@/lib/format';
import { compareSeries, groupByModel, parseProductName, storageSize, type ModelGroup } from '@/lib/models';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Sort: Featured' },
  { value: 'price-asc', label: 'Sort: Price, low to high' },
  { value: 'price-desc', label: 'Sort: Price, high to low' },
  { value: 'name', label: 'Sort: Name A to Z' },
];

// Price bands in Kenyan shillings. `max` is exclusive.
const PRICE_BANDS: { value: string; label: string; min: number; max: number }[] = [
  { value: 'all', label: 'Price', min: 0, max: Infinity },
  { value: 'u50', label: 'Under KSh 50,000', min: 0, max: 50000 },
  { value: '50-100', label: 'KSh 50,000 to 100,000', min: 50000, max: 100000 },
  { value: '100-150', label: 'KSh 100,000 to 150,000', min: 100000, max: 150000 },
  { value: 'o150', label: 'Over KSh 150,000', min: 150000, max: Infinity },
];

const kesOf = (cents: number) => (cents / 100) * USD_TO_KES;

function sortGroups(groups: ModelGroup[], sort: SortKey): ModelGroup[] {
  const sorted = [...groups];
  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => a.minPriceCents - b.minPriceCents);
    case 'price-desc':
      return sorted.sort((a, b) => b.minPriceCents - a.minPriceCents);
    case 'name':
      return sorted.sort((a, b) => a.model.localeCompare(b.model));
    case 'featured':
    default:
      return sorted.sort(
        (a, b) =>
          Number(Boolean(b.badge)) - Number(Boolean(a.badge)) ||
          compareSeries(b.series, a.series) ||
          a.minPriceCents - b.minPriceCents,
      );
  }
}

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  const active = value !== 'all';
  return (
    <label className="relative inline-flex shrink-0">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`h-11 cursor-pointer appearance-none rounded-full border py-0 pl-5 pr-10 text-sm font-semibold outline-none transition focus:ring-2 focus:ring-gold-300 ${
          active ? 'border-ink-900 bg-white text-ink-900' : 'border-transparent bg-ink-100 text-ink-800 hover:bg-ink-200'
        }`}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600" />
    </label>
  );
}

export function ShopPage() {
  usePageMeta({
    title: 'Electronics',
    description: 'Shop phones and electronics with prices in Kenyan shillings, sourced through our global supplier network and shipped worldwide.',
  });
  const { products, loading, error, reload } = useProducts();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('featured');
  const [priceBand, setPriceBand] = useState('all');
  const [series, setSeries] = useState('all');
  const [storage, setStorage] = useState('all');
  const [selected, setSelected] = useState<ModelGroup | null>(null);

  const groups = useMemo(() => groupByModel(products), [products]);
  const seriesOptions = useMemo(() => [...new Set(groups.map((g) => g.series))].sort(compareSeries), [groups]);
  const storageOptions = useMemo(
    () => [...new Set(groups.flatMap((g) => g.storages))].sort((a, b) => storageSize(a) - storageSize(b)),
    [groups],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const band = PRICE_BANDS.find((b) => b.value === priceBand) ?? PRICE_BANDS[0];
    const filtered = groups.filter((group) => {
      if (series !== 'all' && group.series !== series) return false;
      if (storage !== 'all' && !group.storages.includes(storage)) return false;
      const kes = kesOf(group.minPriceCents);
      if (kes < band.min || kes >= band.max) return false;
      if (!needle) return true;
      return `${group.model} ${group.series} ${group.variants.map((v) => parseProductName(v.name).storage).join(' ')}`
        .toLowerCase()
        .includes(needle);
    });
    return sortGroups(filtered, sort);
  }, [groups, query, sort, priceBand, series, storage]);

  const filtersActive = query !== '' || priceBand !== 'all' || series !== 'all' || storage !== 'all';
  const clearFilters = () => {
    setQuery('');
    setPriceBand('all');
    setSeries('all');
    setStorage('all');
  };

  return (
    <div className="bg-ink-50/60">
      <section className="mx-auto max-w-7xl px-5 pb-24 pt-8 sm:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-ink-500">
          <Link to="/" className="font-semibold text-ink-900 hover:text-gold-700">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span>Electronics</span>
        </nav>

        <div className="mt-5 grid gap-3 rounded-2xl bg-white p-3 text-sm font-semibold text-ink-900 shadow-sm sm:grid-cols-3">
          <span className="flex items-center gap-3 rounded-xl p-2">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink-100"><Tag className="h-5 w-5" /></span>
            Prices in Kenyan shillings
          </span>
          <span className="flex items-center gap-3 rounded-xl p-2">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink-100"><Globe2 className="h-5 w-5" /></span>
            Shipped worldwide
          </span>
          <span className="flex items-center gap-3 rounded-xl p-2">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink-100"><MessageCircle className="h-5 w-5" /></span>
            Order and chat on WhatsApp
          </span>
        </div>

        <h1 className="mt-10 text-4xl font-semibold text-ink-900 sm:text-5xl">Electronics</h1>
        <p className="mt-3 max-w-2xl text-ink-600">
          Phones and more, sourced through our global supplier network. Pick a model to see its storage options.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search models"
              aria-label="Search models"
              className="h-11 w-full rounded-full border border-transparent bg-ink-100 pl-11 pr-4 text-sm outline-none transition focus:border-ink-300 focus:bg-white focus:ring-2 focus:ring-gold-300"
            />
          </div>

          <FilterSelect label="Filter by price" value={priceBand} onChange={setPriceBand}>
            {PRICE_BANDS.map((band) => (
              <option key={band.value} value={band.value}>{band.label}</option>
            ))}
          </FilterSelect>

          <FilterSelect label="Filter by model" value={series} onChange={setSeries}>
            <option value="all">Model</option>
            {seriesOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </FilterSelect>

          {storageOptions.length > 0 && (
            <FilterSelect label="Filter by storage" value={storage} onChange={setStorage}>
              <option value="all">Storage</option>
              {storageOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </FilterSelect>
          )}

          <label className="relative ml-auto inline-flex shrink-0">
            <span className="sr-only">Sort products</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className="h-11 cursor-pointer appearance-none rounded-full border border-transparent bg-ink-100 py-0 pl-5 pr-10 text-sm font-semibold text-ink-800 outline-none transition hover:bg-ink-200 focus:ring-2 focus:ring-gold-300"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600" />
          </label>
        </div>

        <p className="mt-6 text-xs text-ink-500" aria-live="polite">
          {loading ? 'Loading' : `${visible.length} ${visible.length === 1 ? 'product' : 'products'}`}
          {filtersActive && !loading && (
            <button type="button" onClick={clearFilters} className="ml-3 font-semibold text-ink-900 underline underline-offset-2">
              Clear filters
            </button>
          )}
        </p>

        <div className="mt-4">
          {error && (
            <div className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-3xl border border-crimson-50 bg-crimson-50 p-8 text-center">
              <AlertTriangle className="h-8 w-8 text-crimson-600" />
              <p className="text-crimson-700">{error}</p>
              <button
                type="button"
                onClick={() => void reload()}
                className="rounded-full bg-ink-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-gold-500 hover:text-ink-900"
              >
                Try again
              </button>
            </div>
          )}

          {!error && loading && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((key) => (
                <div key={key} className="space-y-3 rounded-2xl border border-ink-100 bg-white p-3">
                  <div className="skeleton aspect-[5/4] rounded-xl" />
                  <div className="skeleton h-5 w-2/3 rounded-full" />
                  <div className="skeleton h-4 w-1/2 rounded-full" />
                </div>
              ))}
            </div>
          )}

          {!error && !loading && products.length === 0 && (
            <div className="mx-auto max-w-md py-16 text-center">
              <p className="font-display text-3xl font-semibold text-ink-900">New products coming soon</p>
              <p className="mt-3 text-ink-500">We are restocking the shop. Please check back shortly.</p>
            </div>
          )}

          {!error && !loading && products.length > 0 && visible.length === 0 && (
            <div className="mx-auto max-w-md py-16 text-center">
              <p className="font-display text-3xl font-semibold text-ink-900">No products match your filters</p>
              <p className="mt-3 text-ink-500">Try a different keyword or clear the filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-full border border-gold-400 px-6 py-2.5 text-sm font-semibold text-ink-900 transition hover:bg-gold-50"
              >
                Clear filters
              </button>
            </div>
          )}

          {!error && !loading && visible.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {visible.map((group) => (
                <ModelCard key={group.key} group={group} onOpen={setSelected} />
              ))}
            </div>
          )}
        </div>
      </section>

      <ProductDetailModal group={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
