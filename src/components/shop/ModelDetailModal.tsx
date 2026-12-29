import { useMemo, useState } from 'react';
import { Lock, ShoppingBag } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { StockBadge } from '@/components/shop/StockBadge';
import { useCart } from '@/contexts/CartContext';
import { formatKes, formatPrice } from '@/lib/format';
import type { Product } from '@/lib/types';
import { colorHex, conditionRank, generationOf, storageGb, trimRank, type ModelGroup } from '@/lib/variants';

interface ModelDetailModalProps {
  group: ModelGroup | null;
  groups: ModelGroup[];
  onSwitch: (group: ModelGroup) => void;
  onClose: () => void;
}

export function ModelDetailModal({ group, groups, onSwitch, onClose }: ModelDetailModalProps) {
  if (!group) return null;
  return <ModelDetailContent key={group.key} group={group} groups={groups} onSwitch={onSwitch} onClose={onClose} />;
}

interface Selection {
  storage: string;
  color: string;
  condition: string;
}

const norm = (value: string | null | undefined) => value ?? '';
const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

function chipClass(active: boolean, disabled = false) {
  return `rounded-full border px-4 py-2 text-sm font-medium transition ${
    active ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 bg-white text-ink-700 hover:border-gold-400'
  } ${disabled ? 'opacity-50' : ''}`;
}

function ModelDetailContent({ group, groups, onSwitch, onClose }: Omit<ModelDetailModalProps, 'group'> & { group: ModelGroup }) {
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

  // Keep the selection valid: only combinations that really exist can be chosen.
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
  const summary = [selected.storage, selected.color, selected.condition].filter(Boolean).join(' · ');

  const handleAdd = () => {
    addItem(selected.id, Math.min(quantity, maxQuantity));
    onClose();
    openCart();
  };

  return (
    <Dialog open onClose={onClose} title={group.model}>
      <div className="grid flex-1 gap-0 overflow-y-auto md:grid-cols-2">
        <div className="relative bg-ink-50">
          <img src={selected.image_url} alt={`${group.model} ${summary}`} className="h-full max-h-[420px] w-full object-contain p-3 md:max-h-none" />
        </div>

        <div className="flex flex-col gap-5 p-6 sm:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">{group.subcategory || 'Electronics'}</p>
            {summary && <p className="mt-2 text-sm text-ink-500">{summary}</p>}
            <p className="mt-3 flex flex-wrap items-baseline gap-x-3 text-ink-900">
              <span className="font-display text-4xl font-semibold">{formatPrice(selected.price_cents, 'USD', false)}</span>
              <span className="text-lg font-semibold text-ink-600">/ {formatKes(selected.price_cents)}</span>
            </p>
            {selected.compare_at_cents && selected.compare_at_cents > selected.price_cents && (
              <p className="mt-1 text-sm font-semibold text-emerald-700">
                Save {formatPrice(selected.compare_at_cents - selected.price_cents, 'USD', false)}
                <span className="ml-2 font-normal text-ink-500">Last lowest price: {formatPrice(selected.compare_at_cents, 'USD', false)}</span>
              </p>
            )}
          </div>

          {siblings.length > 1 && (
            <div>
              <p className="text-sm font-medium text-ink-700">Model</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {siblings.map((g) => (
                  <button key={g.key} type="button" onClick={() => onSwitch(g)} aria-pressed={g.key === group.key} className={chipClass(g.key === group.key)}>
                    {g.trim ?? 'Standard'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {storages.length > 0 && (
            <div>
              <p className="text-sm font-medium text-ink-700">Storage</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {storages.map((value) => (
                  <button key={value} type="button" onClick={() => choose({ storage: value })} aria-pressed={sel.storage === value} className={chipClass(sel.storage === value)}>
                    {value}
                  </button>
                ))}
              </div>
            </div>
          )}

          {colors.length > 0 && (
            <div>
              <p className="text-sm font-medium text-ink-700">
                Color: <span className="font-normal text-ink-500">{sel.color}</span>
              </p>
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
                      className={`h-10 w-10 rounded-full border-2 transition ${sel.color === value ? 'border-gold-500 ring-2 ring-gold-200' : 'border-ink-200'} ${out ? 'opacity-40' : ''}`}
                      style={{ backgroundColor: colorHex(value) }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {conditions.length > 1 && (
            <div>
              <p className="text-sm font-medium text-ink-700">Condition</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {conditions.map((value) => (
                  <button key={value} type="button" onClick={() => choose({ condition: value })} aria-pressed={sel.condition === value} className={chipClass(sel.condition === value)}>
                    {value}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selected.description && <p className="text-sm leading-relaxed text-ink-600">{selected.description}</p>}

          <StockBadge product={selected} />

          {!soldOut && (
            <div className="flex items-center justify-between gap-4 border-t border-ink-100 pt-5">
              <span className="text-sm font-medium text-ink-700">Quantity</span>
              <QuantityStepper value={Math.min(quantity, maxQuantity)} max={maxQuantity} onChange={setQuantity} label={`Quantity for ${group.model}`} />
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
