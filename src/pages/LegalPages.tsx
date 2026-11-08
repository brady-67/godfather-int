import { Link } from 'react-router-dom';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { usePageMeta } from '@/hooks/usePageMeta';
import { COMPANY } from '@/lib/company';
import { PRIVACY, RETURNS, TERMS, type LegalDoc } from '@/lib/legal';

function LegalPage({ doc }: { doc: LegalDoc }) {
  usePageMeta({ title: doc.title, description: doc.description });
  return (
    <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">{doc.title}</h1>
      <p className="mt-3 text-sm text-ink-500">Last updated: {doc.updated}</p>

      <div className="mt-10 space-y-9">
        {doc.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-2xl font-semibold">{section.heading}</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-ink-600">
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-ink-100 pt-8 text-sm">
        <a
          href={COMPANY.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-2.5 font-semibold text-white"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Contact us
        </a>
        {[PRIVACY, TERMS, RETURNS]
          .filter((other) => other.path !== doc.path)
          .map((other) => (
            <Link key={other.path} to={other.path} className="font-semibold text-gold-700 hover:text-gold-800">
              {other.title}
            </Link>
          ))}
      </div>
    </section>
  );
}

export const PrivacyPage = () => <LegalPage doc={PRIVACY} />;
export const TermsPage = () => <LegalPage doc={TERMS} />;
export const ReturnsPage = () => <LegalPage doc={RETURNS} />;
