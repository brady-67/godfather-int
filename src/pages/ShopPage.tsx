import { useMemo, useState } from 'react';
import { AlertTriangle, Search, SlidersHorizontal } from 'lucide-react';
import { ProductCard } from '@/components/shop/ProductCard';
import { ElectronicsBanner } from '@/components/shop/ElectronicsBanner';
import { ModelCard } from '@/components/shop/ModelCard';
import { ModelDetailModal } from '@/components/shop/ModelDetailModal';
import { ProductDetailModal } from '@/components/shop/ProductDetailModal';
import { LiquidWave } from '@/components/ui/LiquidWave';
import { Reveal } from '@/components/ui/Reveal';
import { useProducts } from '@/hooks/useProducts';
import { countByCategory, type CategoryFilter } from '@/lib/catalog';
import { PRODUCT_CATEGORIES, type Product } from '@/lib/types';
import { usePageMeta } from '@/hooks/usePageMeta';
import { generationOf, groupModels, trimRank, type ModelGroup } from '@/lib/variants';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name A to Z' },
];

function sortProducts(products: Product[], sort: SortKey): Product[] {
  const sorted = [...products];
  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price_cents - b.price_cents);
    case 'price-desc':
      return sorted.sort((a, b) => b.price_cents - a.price_cents);
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'featured':
    default:
      return sorted.sort((a, b) => Number(Boolean(b.badge)) - Number(Boolean(a.badge)) || a.name.localeCompare(b.name));
  }
}

export function ShopPage() {
  usePageMeta({ title: 'Shop', description: 'Quality electronics, tea and ceramics, textiles, home and kitchen goods, tools and beauty products, sourced through our global supplier network and shipped worldwide.' });
  const { products, loading, error, reload } = useProducts();
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [subcategory, setSubcategory] = useState('All');
  const [trim, setTrim] = useState('All');
  const [generation, setGeneration] = useState('All');
  const [selectedGroup, setSelectedGroup] = useState<ModelGroup | null>(null);

  const isIphone = category === 'Electronics' && subcategory === 'iPhone';
  const iphoneProducts = useMemo(() => products.filter((p) => p.subcategory === 'iPhone' && p.model), [products]);
  const trimOptions = useMemo(
    () => [...new Set(iphoneProducts.map((p) => p.trim_level ?? 'Standard'))].sort((a, b) => trimRank(a) - trimRank(b)),
    [iphoneProducts],
  );
  const generationOptions = useMemo(
    () => [...new Set(iphoneProducts.map((p) => generationOf(p)))].sort((a, b) => b.localeCompare(a, undefined, { numeric: true })),
    [iphoneProducts],
  );

  const counts = useMemo(() => countByCategory(products), [products]);

  const visibleProducts = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      if (category !== 'All' && product.category !== category) return false;
      if (category === 'Electronics' && subcategory !== 'All' && product.subcategory !== subcategory) return false;
      if (isIphone) {
        if (trim !== 'All' && (product.trim_level ?? 'Standard') !== trim) return false;
        if (generation !== 'All' && generationOf(product) !== generation) return false;
      }
      if (!needle) return true;
      return `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(needle);
    });
    return sortProducts(filtered, sort);
  }, [products, category, subcategory, isIphone, trim, generation, query, sort]);

  const { groups, loose } = useMemo(() => {
    const result = groupModels(visibleProducts);
    result.groups.sort((a, b) => {
      if (sort === 'price-asc') return a.fromCents - b.fromCents;
      if (sort === 'price-desc') return b.fromCents - a.fromCents;
      if (sort === 'name') return a.model.localeCompare(b.model, undefined, { numeric: true });
      return b.model.localeCompare(a.model, undefined, { numeric: true });
    });
    return result;
  }, [visibleProducts, sort]);

  const allGroups = useMemo(() => groupModels(products).groups, [products]);

  // Banner photos come from your own product photos: the first in-stock phone/tablet/etc. of each type.
  const tileImages = useMemo(() => {
    const images: Record<string, string> = {};
    for (const product of [...products].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0))) {
      if (product.subcategory && product.image_url && !images[product.subcategory]) images[product.subcategory] = product.image_url;
    }
    return images;
  }, [products]);

  const chooseCategory = (value: CategoryFilter) => {
    setCategory(value);
    setSubcategory('All');
    setTrim('All');
    setGeneration('All');
  };

  const chooseSubcategory = (value: string) => {
    setSubcategory(value);
    setTrim('All');
    setGeneration('All');
  };

  const chipClass = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
      active ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 bg-white text-ink-600 hover:border-gold-400'
    }`;

  const categoryPills: CategoryFilter[] = ['All', ...PRODUCT_CATEGORIES];

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-gold-50 via-white to-white">
        <div className="liquid-blob -left-24 top-10 h-96 w-96 bg-gold-200/60" />
        <div className="liquid-blob -right-20 top-0 h-[28rem] w-[28rem] bg-gold-300/40" style={{ animationDelay: '-6s' }} />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-16 sm:px-8 lg:grid-cols-2 lg:pt-20">
          <Reveal>
            <p className="eyebrow">The Shop</p>
            <h1 className="mt-5 text-5xl font-semibold leading-[1.05] sm:text-6xl">
              Quality goods, <span className="text-gold-shimmer">ready to ship worldwide</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-600">
              Browse a curated selection of physical goods sourced through our global supplier network. Filter by category,
              check live stock, and send your order to our team on WhatsApp.
            </p>
          </Reveal>

          <Reveal delay={150}>
            <div className="relative mx-auto aspect-[5/4] w-full max-w-xl">
              <div className="gold-ring animate-spin-slow absolute -inset-3 rounded-[2.5rem] opacity-80 blur-[1px]" />
              <div className="absolute inset-0 overflow-hidden rounded-[2.2rem] bg-white p-1.5">
                <img
                  src="https://images.pexels.com/photos/7232404/pexels-photo-7232404.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
                  alt="Lustrous gold satin fabric draped in soft folds"
                  className="h-full w-full rounded-[2rem] object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 rounded-2xl border border-gold-200 bg-white/95 px-5 py-4 shadow-gold backdrop-blur animate-float">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">Catalog</p>
                <p className="font-display text-2xl font-semibold text-ink-900">
                  {loading ? 'Loading' : `${products.length} products`}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
        <LiquidWave gradientId="shop-wave" className="bottom-0 h-20" />
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 pt-6 sm:px-8">
        <div className="sticky top-20 z-30 -mx-2 space-y-4 rounded-3xl bg-white/90 p-2 backdrop-blur-xl sm:top-24">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className="field rounded-full py-3 pl-12"
              />
            </div>

            <label className="relative flex items-center gap-3 self-start text-sm text-ink-600 lg:self-auto">
              <SlidersHorizontal className="h-4 w-4 text-gold-700" />
              <span className="sr-only">Sort products</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                className="field w-auto rounded-full py-2.5 pr-10"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categoryPills.map((pill) => {
              const active = category === pill;
              const count = pill === 'All' ? products.length : counts[pill] ?? 0;
              return (
                <button
                  key={pill}
                  type="button"
                  onClick={() => chooseCategory(pill)}
                  aria-pressed={active}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition duration-300 ${
                    active
                      ? 'border-ink-900 bg-ink-900 text-white shadow-soft'
                      : 'border-ink-200 bg-white text-ink-600 hover:border-gold-400 hover:text-ink-900'
                  }`}
                >
                  {pill}
                  <span className={`ml-2 text-xs ${active ? 'text-gold-300' : 'text-ink-400'}`}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {category === 'Electronics' && (
          <div className="mt-8 space-y-5">
            <ElectronicsBanner active={subcategory} images={tileImages} onSelect={chooseSubcategory} />

            {isIphone && iphoneProducts.length > 0 && (
              <div className="space-y-3 rounded-3xl border border-ink-100 p-5">
                <div>
                  <p className="text-sm font-semibold text-ink-900">Type</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {['All', ...trimOptions].map((option) => (
                      <button key={option} type="button" onClick={() => setTrim(option)} aria-pressed={trim === option} className={chipClass(trim === option)}>
                        {option === 'All' ? 'All types' : option}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink-900">Model</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {['All', ...generationOptions].map((option) => (
                      <button key={option} type="button" onClick={() => setGeneration(option)} aria-pressed={generation === option} className={chipClass(generation === option)}>
                        {option === 'All' ? 'All models' : option}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-10">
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
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((key) => (
                <div key={key} className="space-y-4 rounded-3xl border border-ink-100 p-4">
                  <div className="skeleton aspect-[4/3] rounded-2xl" />
                  <div className="skeleton h-4 w-1/3 rounded-full" />
                  <div className="skeleton h-7 w-2/3 rounded-full" />
                  <div className="skeleton h-4 w-full rounded-full" />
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

          {!error && !loading && products.length > 0 && visibleProducts.length === 0 && (
            <div className="mx-auto max-w-md py-16 text-center">
              <p className="font-display text-3xl font-semibold text-ink-900">No products match your search</p>
              <p className="mt-3 text-ink-500">Try a different keyword or choose another category.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
                className="mt-6 rounded-full border border-gold-400 px-6 py-2.5 text-sm font-semibold text-ink-900 transition hover:bg-gold-50"
              >
                Clear filters
              </button>
            </div>
          )}

          {!error && !loading && visibleProducts.length > 0 && category === 'Electronics' && subcategory !== 'All' && (
            <h2 className="mb-5 text-2xl font-semibold text-ink-900">{subcategory} deals</h2>
          )}

          {!error && !loading && visibleProducts.length > 0 && (
            <div className={`grid gap-6 sm:grid-cols-2 ${category === 'Electronics' ? 'lg:grid-cols-4' : 'lg:grid-cols-3 sm:gap-8'}`}>
              {groups.map((group, index) => (
                <Reveal key={group.key} delay={Math.min(index, 5) * 60} className="h-full">
                  <ModelCard group={group} onOpen={setSelectedGroup} />
                </Reveal>
              ))}
              {loose.map((product, index) => (
                <Reveal key={product.id} delay={Math.min(index + groups.length, 5) * 60} className="h-full">
                  <ProductCard product={product} onOpen={setSelectedProduct} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      <ModelDetailModal group={selectedGroup} groups={allGroups} onSwitch={setSelectedGroup} onClose={() => setSelectedGroup(null)} />
    </div>
  );
}
