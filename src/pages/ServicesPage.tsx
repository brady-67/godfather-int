import { Link } from 'react-router-dom';
import { ContactCta } from '@/components/home/ContactCta';
import { ServiceAccordionCard } from '@/components/services/ServiceAccordionCard';
import { PackageBuilder, ProcessSteps, RateCard, TransitChart } from '@/components/services/ServicesSections';
import { Reveal } from '@/components/ui/Reveal';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { COMPANY, whatsappLink } from '@/lib/company';
import { SERVICE_CATEGORIES } from '@/lib/services-data';
import { usePageMeta } from '@/hooks/usePageMeta';

export function ServicesPage() {
  usePageMeta({
    title: 'Services',
    description:
      'Sourcing, express delivery, sea freight, China visa assistance, supplier payments and travel packages from Guangzhou and Nairobi. See prices and delivery times.',
  });

  return (
    <div>
      {/* Hero */}
      <section
        className="bg-ink-900"
        style={{ backgroundImage: 'radial-gradient(60rem 28rem at 85% 0%, rgba(217,169,58,0.16), transparent 70%)' }}
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16 lg:py-24">
          <div>
            <h1 className="text-5xl font-semibold leading-[1.05] text-white sm:text-6xl lg:text-7xl">
              Source in China. Receive in Nairobi.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-200">
              Sourcing, shipping, supplier payments, visas and travel from one team in Guangzhou and Nairobi.
              Individuals, small businesses and large companies are all welcome, and you don't have to buy a full
              container.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href={whatsappLink(`Hello ${COMPANY.name}, I'd like a quote.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-7 py-3.5 text-sm font-semibold text-ink-900 transition hover:bg-gold-300"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Get a quote on WhatsApp
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-gold-300"
              >
                Send an enquiry
              </Link>
            </div>

            <nav className="mt-12 flex flex-wrap gap-x-6 gap-y-3 text-sm" aria-label="Jump to a service group">
              <span className="text-ink-300">Jump to</span>
              {SERVICE_CATEGORIES.map((category) => (
                <a
                  key={category.id}
                  href={`#${category.id}`}
                  className="font-medium text-gold-200 underline decoration-gold-200/40 underline-offset-4 transition hover:text-white hover:decoration-white"
                >
                  {category.eyebrow}
                </a>
              ))}
            </nav>
          </div>

          <TransitChart />
        </div>
      </section>

      {/* Rates */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8" id="rates">
        <Reveal>
          <RateCard />
        </Reveal>
      </section>

      {/* How it works */}
      <section className="bg-ink-100" id="how-it-works">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <Reveal>
            <ProcessSteps />
          </Reveal>
        </div>
      </section>

      {/* All services */}
      <div className="mx-auto max-w-7xl space-y-24 px-5 py-24 sm:px-8">
        <h2 className="max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">Everything we do</h2>
        {SERVICE_CATEGORIES.map((category) => (
          <section key={category.id} id={category.id} className="scroll-mt-28 border-t border-ink-200 pt-12">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <h3 className="text-3xl font-semibold leading-tight sm:text-4xl">{category.eyebrow}</h3>
                <p className="mt-4 max-w-md leading-relaxed text-ink-600">{category.intro}</p>
              </div>
              <div className="divide-y divide-ink-200 overflow-hidden rounded-2xl border border-ink-200">
                {category.services.map((service) => (
                  <ServiceAccordionCard key={service.title} service={service} />
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Packages */}
      <section className="bg-ink-900" id="packages">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <Reveal>
            <PackageBuilder />
          </Reveal>
        </div>
      </section>

      <ContactCta />
    </div>
  );
}
