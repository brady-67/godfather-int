export interface FilterValues {
  min: string;
  max: string;
  inStock: boolean;
  condition: string;
  trim: string;
  generation: string;
}

interface ShopFiltersProps {
  values: FilterValues;
  onChange: (patch: Partial<FilterValues>) => void;
  conditions: string[];
  /** Phone-only filters: shown when iPhone is the chosen type. */
  trims: string[];
  generations: string[];
}

const chip = (active: boolean) =>
  `rounded-full border px-3 py-1.5 text-sm transition ${
    active ? 'border-ink-900 bg-ink-900 font-semibold text-white' : 'border-ink-200 bg-white text-ink-700 hover:border-ink-400'
  }`;

function ChipGroup({ label, all, options, value, onPick }: { label: string; all: string; options: string[]; value: string; onPick: (v: string) => void }) {
  return (
    <section>
      <h3 className="font-sans text-sm font-semibold text-ink-900">{label}</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {['', ...options].map((option) => (
          <button key={option || 'all'} type="button" aria-pressed={value === option} onClick={() => onPick(option)} className={chip(value === option)}>
            {option || all}
          </button>
        ))}
      </div>
    </section>
  );
}

export function ShopFilters({ values, onChange, conditions, trims, generations }: ShopFiltersProps) {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="font-sans text-sm font-semibold text-ink-900">Price (USD)</h3>
        <div className="mt-2 flex items-center gap-2">
          <label className="relative block flex-1">
            <span className="sr-only">Minimum price in dollars</span>
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-400">$</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="Min"
              value={values.min}
              onChange={(event) => onChange({ min: event.target.value })}
              className="field py-2 pl-7 pr-2 text-sm"
            />
          </label>
          <span className="text-ink-400" aria-hidden="true">
            to
          </span>
          <label className="relative block flex-1">
            <span className="sr-only">Maximum price in dollars</span>
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-400">$</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="Max"
              value={values.max}
              onChange={(event) => onChange({ max: event.target.value })}
              className="field py-2 pl-7 pr-2 text-sm"
            />
          </label>
        </div>
      </section>

      <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-ink-800">
        <input
          type="checkbox"
          checked={values.inStock}
          onChange={(event) => onChange({ inStock: event.target.checked })}
          className="h-4 w-4 rounded border-ink-300 accent-ink-900"
        />
        Show only items in stock
      </label>

      {conditions.length > 1 && (
        <ChipGroup label="Condition" all="Any" options={conditions} value={values.condition} onPick={(condition) => onChange({ condition })} />
      )}

      {trims.length > 1 && <ChipGroup label="Type" all="All types" options={trims} value={values.trim} onPick={(trim) => onChange({ trim })} />}

      {generations.length > 1 && (
        <ChipGroup label="Model" all="All models" options={generations} value={values.generation} onPick={(generation) => onChange({ generation })} />
      )}
    </div>
  );
}
