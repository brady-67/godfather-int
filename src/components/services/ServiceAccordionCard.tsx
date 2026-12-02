import { useId, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { COMPANY, whatsappLink } from '@/lib/company';
import type { ServiceItem } from '@/lib/services-data';

export function ServiceAccordionCard({ service }: { service: ServiceItem }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const Icon = service.icon;

  return (
    <div
      className={`liquid-card group rounded-3xl border bg-white shadow-sm transition-colors duration-300 ${
        open ? 'border-gold-400' : 'border-gold-100'
      }`}
    >
      <div className="relative z-10">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full items-center gap-4 rounded-3xl p-5 text-left"
        >
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ring-gold-200 transition ${
              open ? 'bg-gold-400 text-ink-900' : 'bg-gold-50 text-gold-700 group-hover:bg-gold-400 group-hover:text-ink-900'
            }`}
          >
            <Icon className="h-6 w-6" />
          </span>
          <span className="flex-1 text-lg font-semibold leading-snug text-ink-900">{service.title}</span>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-gold-700 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        <div
          id={panelId}
          role="region"
          aria-label={`${service.title} details`}
          aria-hidden={!open}
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
            open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          }`}
        >
          <div className="overflow-hidden">
            <div className="space-y-4 px-5 pb-5">
              <p className="text-sm leading-relaxed text-ink-600">{service.description}</p>

              {service.details && service.details.length > 0 && (
                <ul className="space-y-2 text-sm text-ink-700">
                  {service.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              )}

              <a
                href={whatsappLink(`Hello ${COMPANY.name}, I'd like to enquire about: ${service.title}.`)}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={open ? 0 : -1}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gold-500 hover:text-ink-900"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Enquire on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
