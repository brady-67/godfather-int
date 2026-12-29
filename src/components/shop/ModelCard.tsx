import { formatKes, formatPrice } from '@/lib/format';
import { colorHex, type ModelGroup } from '@/lib/variants';

interface ModelCardProps {
  group: ModelGroup;
  onOpen: (group: ModelGroup) => void;
}

export function ModelCard({ group, onOpen }: ModelCardProps) {
  const shownColors = group.colors.slice(0, 6);
  const extra = group.colors.length - shownColors.length;
  return (
    <article className="liquid-card group flex h-full flex-col rounded-3xl border border-ink-100 bg-white p-4 shadow-sm">
      <button
        type="button"
        onClick={() => onOpen(group)}
        aria-label={`Choose options for ${group.model}`}
        className="relative z-10 block w-full shrink-0 overflow-hidden rounded-2xl bg-ink-50 text-left"
      >
        <img
          src={group.image_url}
          alt={group.model}
          loading="lazy"
          className={`aspect-[4/3] w-full object-contain p-2 transition duration-700 ease-out group-hover:scale-105 ${group.anyInStock ? '' : 'opacity-60'}`}
        />
      </button>

      <div className="relative z-10 mt-5 flex flex-1 flex-col">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">{group.subcategory || 'Electronics'}</p>
        <h3 className="mt-2 text-2xl font-semibold leading-tight text-ink-900">{group.model}</h3>
        {group.storages.length > 0 && <p className="mt-2 text-sm text-ink-500">{group.storages.join(' · ')}</p>}

        {shownColors.length > 0 && (
          <div className="mt-3 flex items-center gap-1.5" aria-label="Available colors">
            {shownColors.map((name) => (
              <span key={name} title={name} className="h-4 w-4 rounded-full border border-ink-200" style={{ backgroundColor: colorHex(name) }} />
            ))}
            {extra > 0 && <span className="text-xs text-ink-500">+{extra}</span>}
          </div>
        )}

        <div className="mt-auto pt-5">
          <p className="text-xs text-ink-500">{group.anyInStock ? 'From' : 'Currently out of stock'}</p>
          <p className="flex flex-wrap items-baseline gap-x-2 text-ink-900">
            <span className="font-display text-3xl font-semibold">{formatPrice(group.fromCents, 'USD', false)}</span>
            <span className="text-sm font-semibold text-ink-600">/ {formatKes(group.fromCents)}</span>
          </p>
          <button
            type="button"
            onClick={() => onOpen(group)}
            className="liquid-fill mt-3 flex w-full items-center justify-center rounded-full bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white"
          >
            <span className="relative z-10">Choose options</span>
          </button>
        </div>
      </div>
    </article>
  );
}
