import { useId, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { COMPANY, whatsappLink } from '@/lib/company';
import type { ServiceItem } from '@/lib/services-data';

/** One expandable row. Press it to open the full details and the WhatsApp enquiry button. */
export function ServiceAccordionCard({ service }: { service: ServiceItem }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const Icon = service.icon;

  return (
    <div className={`transition-colors duration-300 ${open ? 'bg-gold-50/70' : 'bg-white hover:bg-ink-50'}`}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center gap-4 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold-500 sm:px-6 sm:py-5"
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 transition-colors duration-300 ${
            open ? 'bg-gold-400 text-ink-900 ring-gold-400' : 'bg-white text-gold-700 ring-gold-200'
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="flex-1 text-base font-semibold leading-snug text-ink-900 sm:text-lg">{service.title}</span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-ink-400 transition-transform duration-300 motion-reduce:transition-none ${
            open ? 'rotate-180 text-gold-700' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <div
        id={panelId}
        role="region"
        aria-label={`${service.title} details`}
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-4 px-5 pb-6 pl-5 sm:pl-[4.75rem] sm:pr-6">
            <p className="max-w-prose text-sm leading-relaxed text-ink-600">{service.description}</p>

            {service.details && service.details.length > 0 && (
              <ul className="max-w-prose space-y-2 text-sm text-ink-700">
                {service.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-2.5">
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
              className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gold-500 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Enquire on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
