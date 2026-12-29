import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs, RelatedRow } from '@/components/shop/ProductPageParts';
import { PurchasePanel } from '@/components/shop/PurchasePanel';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useProducts } from '@/hooks/useProducts';
import { formatPrice } from '@/lib/format';
import { buildListings, orderListings } from '@/lib/listings';
import type { Product } from '@/lib/types';
import { colorHex, conditionRank, generationOf, groupModels, storageGb, trimRank, variantLabel, type ModelGroup } from '@/lib/variants';

export function ModelPage() {
  const { modelSlug } = useParams();
  const { products, loading } = useProducts();
  const groups = useMemo(() => groupModels(products).groups, [products]);
  const group = groups.find((g) => g.slug === modelSlug) ?? null;

  usePageMeta({
    title: group?.model ?? 'Shop',
    description: group ? `Choose storage, color and condition for the ${group.model}. Ships worldwide.` : 'Browse our shop.',
  });

  if (loading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-8 lg:grid-cols-2">
        <div className="skeleton aspect-square rounded-2xl" />
        <div className="space-y-4">
          <div className="skeleton h-8 w-2/3 rounded-full" />
          <div className="skeleton h-12 w-1/3 rounded-full" />
          <div className="skeleton h-40 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <p className="text-2xl font-semibold text-ink-900">We could not find that model</p>
        <p className="mt-2 text-ink-500">It may have sold out and been removed from the shop.</p>
        <Link to="/shop" className="mt-6 inline-block rounded-lg bg-ink-900 px-6 py-2.5 text-sm font-semibold text-white">
          Back to the shop
        </Link>
      </div>
    );
  }

  return <ModelDetails key={group.key} group={group} products={products} />;
}

interface Selection {
  storage: string;
  color: string;
  condition: string;
}

const norm = (value: string | null | undefined) => value ?? '';
const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

const optionClass = (active: boolean, disabled = false) =>
  `rounded-lg border px-4 py-2.5 text-left transition ${
    active ? 'border-ink-900 ring-1 ring-ink-900' : 'border-ink-200 hover:border-ink-400'
  } ${disabled ? 'opacity-60' : ''}`;

function ModelDetails({ group, products: allProducts }: { group: ModelGroup; products: Product[] }) {
  const { products } = group;

  const start = useMemo(
    () => [...products].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || a.price_cents - b.price_cents)[0],
    [products],
  );
  const [sel, setSel] = useState<Selection>({ storage: norm(start.storage), color: norm(start.color), condition: norm(start.condition) });

  const storages = unique(products.map((p) => norm(p.storage))).sort((a, b) => storageGb(a) - storageGb(b));
  const conditions = unique(products.map((p) => norm(p.condition))).sort((a, b) => conditionRank(a) - conditionRank(b));
  const colors = unique(products.filter((p) => norm(p.storage) === sel.storage && norm(p.condition) === sel.condition).map((p) => norm(p.color)));

  const generation = generationOf(products[0]);
  const listings = useMemo(() => buildListings(allProducts), [allProducts]);
  const siblings = listings
    .filter((l) => l.kind === 'group' && l.group.subcategory === group.subcategory && generationOf(l.group.products[0]) === generation)
    .map((l) => (l.kind === 'group' ? l.group : group))
    .sort((a, b) => trimRank(a.trim) - trimRank(b.trim));

  const find = (s: Selection): Product | undefined =>
    products.find((p) => norm(p.storage) === s.storage && norm(p.color) === s.color && norm(p.condition) === s.condition);

  // Only combinations that really exist can be chosen.
  const resolve = (next: Selection): Selection => {
    const s = { ...next };
    if (!products.some((p) => norm(p.storage) === s.storage && norm(p.condition) === s.condition)) {
      const alt = products.find((p) => norm(p.storage) === s.storage) ?? products[0];
      s.storage = norm(alt.storage);
      s.condition = norm(alt.condition);
    }
    if (!find(s)) {
      const pool = products.filter((p) => norm(p.storage) === s.storage && norm(p.condition) === s.condition);
      s.color = norm((pool.find((p) => p.stock > 0) ?? pool[0]).color);
    }
    return s;
  };

  /** Cheapest in-stock price for a storage and/or condition, so each option can show what it costs. */
  const priceFor = (match: Partial<Pick<Selection, 'storage' | 'condition'>>) => {
    const pool = products.filter(
      (p) => (match.storage === undefined || norm(p.storage) === match.storage) && (match.condition === undefined || norm(p.condition) === match.condition),
    );
    const inStock = pool.filter((p) => p.stock > 0);
    const list = inStock.length ? inStock : pool;
    if (list.length === 0) return null;
    return { cents: Math.min(...list.map((p) => p.price_cents)), inStock: inStock.length > 0 };
  };

  const selected = find(sel) ?? products[0];

  const related = orderListings(
    listings.filter((l) => l.kind === 'group' && l.key !== `g:${group.key}` && l.group.subcategory === group.subcategory),
    'featured',
    false,
  ).slice(0, 4);

  const backTo = `/shop?cat=Electronics&sub=${encodeURIComponent(group.subcategory)}`;
  const details = [
    ['Model', group.model],
    ['Storage', selected.storage],
    ['Color', selected.color],
    ['Condition', selected.condition],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-8 lg:pb-20">
        <Breadcrumbs
          trail={[
            { label: 'Shop', to: '/shop' },
            { label: group.subcategory || 'Electronics', to: backTo },
            { label: group.model },
          ]}
        />

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl bg-ink-50/70 p-6 sm:p-10">
              <img
                src={selected.image_url}
                alt={`${group.model} ${variantLabel(selected)}`}
                className="mx-auto aspect-square w-full max-w-[520px] object-contain"
              />
            </div>
          </div>

          <PurchasePanel product={selected} title={group.model} summary={variantLabel(selected)}>
            <div className="space-y-6">
              {siblings.length > 1 && (
                <section>
                  <h2 className="font-sans !text-sm font-semibold text-ink-900">Type</h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {siblings.map((g) => (
                      <Link
                        key={g.key}
                        to={`/shop/m/${g.slug}`}
                        aria-current={g.key === group.key ? 'page' : undefined}
                        className={`rounded-full border px-4 py-2 text-sm transition ${
                          g.key === group.key ? 'border-ink-900 bg-ink-900 font-semibold text-white' : 'border-ink-200 text-ink-700 hover:border-ink-400'
                        }`}
                      >
                        {g.trim ?? 'Standard'}
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {storages.length > 0 && (
                <section>
                  <h2 className="font-sans !text-sm font-semibold text-ink-900">Storage</h2>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {storages.map((value) => {
                      const price = priceFor({ storage: value, condition: sel.condition }) ?? priceFor({ storage: value });
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={sel.storage === value}
                          onClick={() => setSel(resolve({ ...sel, storage: value }))}
                          className={optionClass(sel.storage === value, price ? !price.inStock : false)}
                        >
                          <span className="block text-sm font-semibold text-ink-900">{value}</span>
                          <span className="block text-xs tabular-nums text-ink-500">
                            {price ? (price.inStock ? formatPrice(price.cents, 'USD', false) : 'Out of stock') : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {colors.length > 0 && (
                <section>
                  <h2 className="font-sans !text-sm font-semibold text-ink-900">
                    Color <span className="font-normal text-ink-500">{sel.color}</span>
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-3">
                    {colors.map((value) => {
                      const option = find({ ...sel, color: value });
                      const out = !option || option.stock <= 0;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setSel(resolve({ ...sel, color: value }))}
                          aria-label={`${value}${out ? ' (out of stock)' : ''}`}
                          aria-pressed={sel.color === value}
                          title={out ? `${value} (out of stock)` : value}
                          className={`h-10 w-10 rounded-full border-2 border-white shadow-[0_0_0_1px_#C9D3E1] transition ${
                            sel.color === value ? 'shadow-[0_0_0_2px_#0F2540]' : 'hover:shadow-[0_0_0_2px_#9FAEC4]'
                          } ${out ? 'opacity-40' : ''}`}
                          style={{ backgroundColor: colorHex(value) }}
                        />
                      );
                    })}
                  </div>
                </section>
              )}

              {conditions.length > 1 && (
                <section>
                  <h2 className="font-sans !text-sm font-semibold text-ink-900">Condition</h2>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {conditions.map((value) => {
                      const price = priceFor({ storage: sel.storage, condition: value }) ?? priceFor({ condition: value });
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={sel.condition === value}
                          onClick={() => setSel(resolve({ ...sel, condition: value }))}
                          className={optionClass(sel.condition === value, price ? !price.inStock : false)}
                        >
                          <span className="block text-sm font-semibold text-ink-900">{value}</span>
                          <span className="block text-xs tabular-nums text-ink-500">
                            {price ? (price.inStock ? formatPrice(price.cents, 'USD', false) : 'Out of stock') : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          </PurchasePanel>
        </div>

        <div className="mt-12 grid gap-10 border-t border-ink-100 pt-10 md:grid-cols-2">
          {selected.description && (
            <section>
              <h2 className="font-sans !text-xl font-semibold text-ink-900">About this device</h2>
              <p className="mt-3 max-w-prose leading-relaxed text-ink-600">{selected.description}</p>
            </section>
          )}
          <section>
            <h2 className="font-sans !text-xl font-semibold text-ink-900">Details</h2>
            <dl className="mt-3 divide-y divide-ink-100 rounded-xl border border-ink-100 text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 px-4 py-3">
                  <dt className="text-ink-500">{label}</dt>
                  <dd className="font-semibold text-ink-900">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <RelatedRow title={`More ${group.subcategory || 'electronics'}`} listings={related} />
      </div>
    </div>
  );
}
