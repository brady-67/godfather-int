import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Reveal } from '@/components/ui/Reveal';
import { GLOBAL_REGIONS } from '@/lib/services-data';

const GlobeVisual = lazy(() => import('@/components/home/GlobeVisual').then((m) => ({ default: m.GlobeVisual })));

function LazyGlobe() {
  // Only download the heavy 3D globe once the section is close to the screen
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShow(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="flex w-full justify-center">
      {show ? (
        <Suspense fallback={<div className="aspect-square w-full max-w-md sm:max-w-lg" />}>
          <GlobeVisual />
        </Suspense>
      ) : (
        <div className="aspect-square w-full max-w-md sm:max-w-lg" />
      )}
    </div>
  );
}

export function GlobalCoverage() {
  return (
    <section className="relative overflow-hidden bg-gold-50/50 py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Global Coverage</p>
          <h2 className="mt-5 text-4xl font-semibold leading-tight sm:text-5xl">
            Serving clients on <span className="text-gold-shimmer">every continent</span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-600">
            Wherever your business grows, our network follows. From sourcing hubs to final delivery, we support clients
            across six regions of the world.
          </p>
        </Reveal>

        <Reveal delay={100} className="mt-16 flex justify-center">
          <LazyGlobe />
        </Reveal>
      </div>

      <div className="mt-20 overflow-hidden border-y border-gold-200 bg-white py-5">
        <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap">
          {[...GLOBAL_REGIONS, ...GLOBAL_REGIONS].map((region, index) => (
            <span key={`${region.name}-${index}`} className="flex items-center gap-10">
              <span className="font-display text-3xl font-semibold text-ink-800">{region.name}</span>
              <span className="h-2 w-2 rotate-45 bg-gold-400" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
