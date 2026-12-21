import { formatKsh } from '@/lib/format';
import type { ModelGroup } from '@/lib/models';

interface ModelCardProps {
  group: ModelGroup;
  onOpen: (group: ModelGroup) => void;
}

export function ModelCard({ group, onOpen }: ModelCardProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(group)}
      aria-label={`View options for ${group.model}`}
      className="group flex h-full w-full flex-col rounded-2xl border border-ink-100 bg-white p-3 text-left shadow-sm transition hover:border-gold-300 hover:shadow-soft"
    >
      <span className="relative block w-full overflow-hidden rounded-xl bg-ink-50">
        <img
          src={group.image_url}
          alt={group.model}
          loading="lazy"
          className={`aspect-[5/4] w-full object-contain p-1 transition duration-500 group-hover:scale-105 ${
            group.inStock ? '' : 'opacity-60'
          }`}
        />
        {group.badge && (
          <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-800 shadow-sm">
            {group.badge}
          </span>
        )}
      </span>

      <span className="mt-3 line-clamp-2 min-h-[2.4em] text-base font-semibold leading-tight text-ink-900">{group.model}</span>

      {group.storages.length > 0 && (
        <span className="mt-2 flex flex-wrap gap-1">
          {group.storages.map((storage) => (
            <span key={storage} className="rounded-full bg-ink-50 px-2 py-0.5 text-[11px] font-medium text-ink-600">
              {storage}
            </span>
          ))}
        </span>
      )}

      <span className="mt-auto block pt-3">
        <span className="block text-[11px] text-ink-500">{group.variants.length > 1 ? 'Starting at' : 'Price'}</span>
        <span className="block font-display text-xl font-semibold text-ink-900">{formatKsh(group.minPriceCents)}</span>
        {!group.inStock && <span className="mt-1 block text-xs font-semibold text-crimson-700">Out of stock</span>}
      </span>
    </button>
  );
}
