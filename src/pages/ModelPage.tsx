import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Lock, ShoppingBag, Truck } from 'lucide-react';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { StockBadge } from '@/components/shop/StockBadge';
import { useCart } from '@/contexts/CartContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useProducts } from '@/hooks/useProducts';
import { formatKes, formatPrice } from '@/lib/format';
import type { Product } from '@/lib/types';
import { colorHex, conditionRank, generationOf, groupModels, storageGb, trimRank, type ModelGroup } from '@/lib/variants';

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
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-2">
        <div className="skeleton aspect-square rounded-3xl" />
        <div className="space-y-4">
          <div className="skeleton h-8 w-2/3 rounded-full" />
          <div className="skeleton h-12 w-1/3 rounded-full" />
          <div className="skeleton h-40 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <p className="font-display text-3xl font-semibold text-ink-900">We could not find that model</p>
        <Link to="/shop" className="mt-6 inline-block rounded-full bg-ink-900 px-6 py-2.5 text-sm font-semibold text-white">
          Back to the shop
        </Link>
      </div>
    );
  }

  return <ModelDetails key={group.key} group={group} groups={groups} />;
}

interface Selection {
  storage: string;
  color: string;
  condition: string;
}

const norm = (value: string | null | undefined) => value ?? '';
const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

function chipClass(active: boolean) {
  return `rounded-full border px-4 py-2 text-sm font-medium transition ${
    active ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 bg-white text-ink-700 hover:border-gold-400'
  }`;
}

function ModelDetails({ group, groups }: { group: ModelGroup; groups: ModelGroup[] }) {
  const { addItem, openCart } = useCart();
  const { products } = group;

  const start = useMemo(
    () => [...products].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || a.price_cents - b.price_cents)[0],
    [products],
  );
  const [sel, setSel] = useState<Selection>({ storage: norm(start.storage), color: norm(start.color), condition: norm(start.condition) });
  const [quantity, setQuantity] = useState(1);

  const storages = unique(products.map((p) => norm(p.storage))).sort((a, b) => storageGb(a) - storageGb(b));
  const conditions = unique(products.map((p) => norm(p.condition))).sort((a, b) => conditionRank(a) - conditionRank(b));
  const colors = unique(products.filter((p) => norm(p.storage) === sel.storage && norm(p.condition) === sel.condition).map((p) => norm(p.color)));

  const generation = generationOf(products[0]);
  const siblings = groups
    .filter((g) => g.subcategory === group.subcategory && generationOf(g.products[0]) === generation)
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

  const choose = (partial: Partial<Selection>) => {
    setSel(resolve({ ...sel, ...partial }));
    setQuantity(1);
  };

  const selected = find(sel) ?? products[0];
  const soldOut = selected.stock <= 0;
  const maxQuantity = Math.max(1, Math.min(99, selected.stock));
  const saving = selected.compare_at_cents && selected.compare_at_cents > selected.price_cents ? selected.compare_at_cents - selected.price_cents : 0;
  const backTo = `/shop?cat=Electronics&sub=${encodeURIComponent(group.subcategory)}`;

  const handleAdd = () => {
    addItem(selected.id, Math.min(quantity, maxQuantity));
    openCart();
  };

  return (
    <div className="bg-ink-50/60">
      <div className="mx-auto max-w-7xl px-5 pb-20 pt-8 sm:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-ink-500">
          <Link to="/shop" className="hover:text-ink-900">Shop</Link>
          <ChevronRight className="h-4 w-4" />
          <Link to={backTo} className="hover:text-ink-900">{group.subcategory || 'Electronics'}</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-ink-900">{group.model}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
          <div className="rounded-3xl bg-white p-6 shadow-sm lg:sticky lg:top-28 lg:self-start">
            <img
              src={selected.image_url}
              alt={`${group.model} ${[selected.storage, selected.color].filter(Boolean).join(' ')}`}
              className="mx-auto aspect-square w-full max-w-[560px] object-contain"
            />
          </div>

          <div className="space-y-7 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <div>
              <h1 className="text-3xl font-semibold leading-tight text-ink-900 sm:text-4xl">{group.model}</h1>
              <p className="mt-2 text-sm text-ink-500">{[selected.condition, selected.color, selected.storage].filter(Boolean).join(' · ')}</p>
            </div>

            <div>
              <p className="flex flex-wrap items-baseline gap-x-3">
                <span className="font-display text-4xl font-semibold text-emerald-700">{formatPrice(selected.price_cents, 'USD', false)}</span>
                <span className="text-lg font-semibold text-ink-600">/ {formatKes(selected.price_cents)}</span>
              </p>
              {saving > 0 && selected.compare_at_cents && (
                <p className="mt-1 text-sm font-semibold text-emerald-700">
                  Save {formatPrice(saving, 'USD', false)}
                  <span className="ml-2 font-normal text-ink-500">Last lowest price: {formatPrice(selected.compare_at_cents, 'USD', false)}</span>
                </p>
              )}
            </div>

            {siblings.length > 1 && (
              <section>
                <h2 className="text-sm font-semibold text-ink-900">Type</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {siblings.map((g) => (
                    <Link key={g.key} to={`/shop/m/${g.slug}`} aria-current={g.key === group.key ? 'page' : undefined} className={chipClass(g.key === group.key)}>
                      {g.trim ?? 'Standard'}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {storages.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-ink-900">Storage</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {storages.map((value) => (
                    <button key={value} type="button" onClick={() => choose({ storage: value })} aria-pressed={sel.storage === value} className={chipClass(sel.storage === value)}>
                      {value}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {colors.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-ink-900">
                  Color: <span className="font-normal text-ink-500">{sel.color}</span>
                </h2>
                <div className="mt-2 flex flex-wrap gap-3">
                  {colors.map((value) => {
                    const option = find({ ...sel, color: value });
                    const out = !option || option.stock <= 0;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => choose({ color: value })}
                        aria-label={`${value}${out ? ' (out of stock)' : ''}`}
                        aria-pressed={sel.color === value}
                        title={out ? `${value} (out of stock)` : value}
                        className={`h-11 w-11 rounded-full border-2 transition ${sel.color === value ? 'border-gold-500 ring-2 ring-gold-200' : 'border-ink-200'} ${out ? 'opacity-40' : ''}`}
                        style={{ backgroundColor: colorHex(value) }}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            {conditions.length > 1 && (
              <section>
                <h2 className="text-sm font-semibold text-ink-900">Condition</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {conditions.map((value) => (
                    <button key={value} type="button" onClick={() => choose({ condition: value })} aria-pressed={sel.condition === value} className={chipClass(sel.condition === value)}>
                      {value}
                    </button>
                  ))}
                </div>
              </section>
            )}

            <StockBadge product={selected} />

            {!soldOut && (
              <div className="flex items-center justify-between gap-4 border-t border-ink-100 pt-5">
                <span className="text-sm font-medium text-ink-700">Quantity</span>
                <QuantityStepper value={Math.min(quantity, maxQuantity)} max={maxQuantity} onChange={setQuantity} label={`Quantity for ${group.model}`} />
              </div>
            )}

            <div className="space-y-3">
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
              <p className="flex items-center justify-center gap-2 text-xs text-ink-500">
                <Truck className="h-3.5 w-3.5" /> Ships worldwide
                <span aria-hidden="true">·</span>
                <Lock className="h-3.5 w-3.5" /> Secure checkout
              </p>
            </div>

            {selected.description && (
              <section className="border-t border-ink-100 pt-5">
                <h2 className="text-sm font-semibold text-ink-900">About this device</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{selected.description}</p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
