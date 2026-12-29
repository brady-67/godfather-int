import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Headphones,
  Laptop,
  LayoutGrid,
  Microwave,
  Smartphone,
  Tablet,
  Watch,
  type LucideIcon,
} from 'lucide-react';
import { ELECTRONICS_SUBCATEGORIES } from '@/lib/types';

const ICONS: Record<string, LucideIcon> = {
  All: LayoutGrid,
  iPhone: Smartphone,
  Android: Smartphone,
  iPad: Tablet,
  MacBook: Laptop,
  'Windows Laptops': Laptop,
  AirPods: Headphones,
  'Gaming consoles': Gamepad2,
  Smartwatches: Watch,
  'Home appliances': Microwave,
};

interface ElectronicsBannerProps {
  active: string;
  images?: Record<string, string>;
  onSelect: (value: string) => void;
}

export function ElectronicsBanner({ active, images = {}, onSelect }: ElectronicsBannerProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ left: false, right: true });

  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdge({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update]);

  const scrollBy = (direction: 1 | -1) => scroller.current?.scrollBy({ left: direction * 320, behavior: 'smooth' });
  const arrow = (enabled: boolean) =>
    `flex h-10 w-10 items-center justify-center rounded-full transition ${
      enabled ? 'bg-ink-900 text-white hover:bg-gold-500 hover:text-ink-900' : 'cursor-default bg-ink-100 text-ink-300'
    }`;

  return (
    <div className="py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-ink-900 sm:text-2xl">Shop our most wanted</h2>
        <div className="flex gap-2">
          <button type="button" aria-label="Scroll left" onClick={() => scrollBy(-1)} disabled={!edge.left} className={arrow(edge.left)}>
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" aria-label="Scroll right" onClick={() => scrollBy(1)} disabled={!edge.right} className={arrow(edge.right)}>
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={scroller}
        onScroll={update}
        className="mt-5 flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-6"
      >
        {['All', ...ELECTRONICS_SUBCATEGORIES].map((name) => {
          const Icon = ICONS[name] ?? LayoutGrid;
          const selected = active === name;
          return (
            <button
              key={name}
              type="button"
              onClick={() => onSelect(name)}
              aria-pressed={selected}
              className="group flex w-28 shrink-0 flex-col items-center gap-2 text-center sm:w-32"
            >
              <span
                className={`flex h-24 w-28 items-center justify-center rounded-2xl transition sm:h-28 sm:w-32 ${
                  selected ? 'bg-white ring-2 ring-gold-500 shadow-soft' : 'group-hover:bg-white'
                }`}
              >
                {images[name] ? (
                  <img src={images[name]} alt="" loading="lazy" className="h-20 w-auto max-w-[90%] object-contain sm:h-24" />
                ) : (
                  <Icon className={`h-10 w-10 ${selected ? 'text-gold-700' : 'text-ink-400'}`} />
                )}
              </span>
              <span className={`text-sm leading-tight ${selected ? 'font-semibold text-ink-900' : 'font-medium text-ink-700'}`}>
                {name === 'All' ? 'All electronics' : name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
