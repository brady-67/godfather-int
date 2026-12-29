import { Plus } from 'lucide-react';
import { formatKes, formatPrice } from '@/lib/format';
import { colorHex, type ModelGroup } from '@/lib/variants';

interface ModelCardProps {
  group: ModelGroup;
  onOpen: (group: ModelGroup) => void;
}

export function ModelCard({ group, onOpen }: ModelCardProps) {
  const shownColors = group.colors.slice(0, 5);
  const extra = group.colors.length - shownColors.length;
  const saving = group.compareAtCents ? group.compareAtCents - group.fromCents : 0;

  return (
    <article className="flex h-full flex-col rounded-2xl bg-white p-4 shadow-sm transition hover:shadow-md">
      <button type="button" onClick={() => onOpen(group)} aria-label={`Choose options for ${group.model}`} className="block w-full text-left">
        <img
          src={group.image_url}
          alt={group.model}
          loading="lazy"
          className={`mx-auto aspect-square w-full max-w-[220px] object-contain ${group.anyInStock ? '' : 'opacity-50'}`}
        />
      </button>

      {shownColors.length > 0 && (
        <div className="mt-2 flex items-center justify-center gap-1.5" aria-label="Available colors">
          {shownColors.map((name) => (
            <span key={name} title={name} className="h-3.5 w-3.5 rounded-full border border-ink-200" style={{ backgroundColor: colorHex(name) }} />
          ))}
          {extra > 0 && <span className="text-xs text-ink-500">+{extra}</span>}
        </div>
      )}

      <div className="mt-3 flex flex-1 flex-col">
        {saving > 0 && (
          <span className="mb-2 inline-flex w-fit items-center rounded-md bg-emerald-200 px-2 py-0.5 text-xs font-semibold text-emerald-900">Price drop</span>
        )}
        <h3 className="text-lg font-semibold leading-snug text-ink-900">{group.model}</h3>
        {group.subtitle && <p className="mt-1 text-sm text-ink-500">{group.subtitle}</p>}
        {group.storages.length > 1 && <p className="mt-0.5 text-sm text-ink-500">{group.storages.length} storage options</p>}

        <div className="mt-auto pt-4">
          {!group.anyInStock ? (
            <p className="text-sm font-semibold text-ink-500">Currently out of stock</p>
          ) : (
            <>
              <p className="text-xs text-ink-500">From</p>
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-display text-3xl font-semibold text-emerald-700">{formatPrice(group.fromCents, 'USD', false)}</span>
                <span className="text-sm font-semibold text-ink-600">/ {formatKes(group.fromCents)}</span>
              </p>
              {saving > 0 && group.compareAtCents && (
                <>
                  <p className="mt-1 text-sm font-semibold text-emerald-700">Save {formatPrice(saving, 'USD', false)}</p>
                  <p className="text-xs text-ink-500">Last lowest price: {formatPrice(group.compareAtCents, 'USD', false)}</p>
                </>
              )}
            </>
          )}
          <button
            type="button"
            onClick={() => onOpen(group)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-ink-900 bg-white px-4 py-2.5 text-sm font-semibold text-ink-900 transition hover:bg-ink-900 hover:text-white"
          >
            <Plus className="h-4 w-4" />
            Choose options
          </button>
        </div>
      </div>
    </article>
  );
}
