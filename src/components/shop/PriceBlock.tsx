import { formatKes, formatPrice } from '@/lib/format';

interface PriceBlockProps {
  cents: number;
  /** Previous price in cents. Shown struck through with a "Save" label when it is higher than `cents`. */
  previousCents?: number | null;
  prefix?: string;
  size?: 'md' | 'lg';
}

export function PriceBlock({ cents, previousCents, prefix, size = 'md' }: PriceBlockProps) {
  const saving = previousCents && previousCents > cents ? previousCents - cents : 0;
  const large = size === 'lg';

  return (
    <div>
      {prefix && <p className="text-xs text-ink-500">{prefix}</p>}
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className={`font-bold tabular-nums text-ink-900 ${large ? 'text-3xl' : 'text-xl'}`}>{formatPrice(cents, 'USD', false)}</span>
        {saving > 0 && previousCents && (
          <s className={`tabular-nums text-ink-400 ${large ? 'text-base' : 'text-sm'}`}>{formatPrice(previousCents, 'USD', false)}</s>
        )}
      </p>
      <p className={`tabular-nums text-ink-500 ${large ? 'text-base' : 'text-sm'}`}>{formatKes(cents)}</p>
      {saving > 0 && (
        <p className="mt-1.5 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-xs font-semibold text-emerald-700">
          Save {formatPrice(saving, 'USD', false)}
        </p>
      )}
    </div>
  );
}
