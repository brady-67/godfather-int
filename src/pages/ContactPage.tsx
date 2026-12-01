import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { usePageMeta } from '@/hooks/usePageMeta';
import { COMPANY } from '@/lib/company';
import { SERVICE_CATEGORIES } from '@/lib/services-data';

const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;
const SUPPORT_EMAIL = 'support.godfatherinternational@gmail.com';

type Status = 'idle' | 'sending' | 'sent' | 'error';

const fieldClass =
  'mt-2 w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm text-ink-900 outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-200';

export function ContactPage() {
  usePageMeta({
    title: 'Contact Us',
    description: `Send an enquiry to ${COMPANY.name}. Sourcing, logistics, travel, immigration and shop support from Nairobi and Guangzhou.`,
  });
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    // Hidden spam trap: real people never tick this
    if (data.get('botcheck')) return;

    if (!ACCESS_KEY) {
      setStatus('error');
      setError(`The form is not set up yet. Please email ${SUPPORT_EMAIL} or message us on WhatsApp.`);
      return;
    }

    setStatus('sending');
    setError('');
    try {
      const service = String(data.get('service') || 'General enquiry');
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: `New website enquiry: ${service}`,
          from_name: `${COMPANY.name} website`,
          name: data.get('name'),
          email: data.get('email'),
          phone: data.get('phone'),
          service,
          message: data.get('message'),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Request failed');
      setStatus('sent');
      form.reset();
    } catch {
      setStatus('error');
      setError(`Something went wrong sending your message. Please try again, or email ${SUPPORT_EMAIL}.`);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <div className="max-w-2xl">
        <p className="eyebrow">Contact</p>
        <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">Send us an enquiry</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-600">
          Tell us what you need and our team will reply by email, usually within one business day.
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-sm sm:p-8">
          {status === 'sent' ? (
            <div className="py-10 text-center" role="status">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h2 className="mt-4 text-2xl font-semibold">Message sent</h2>
              <p className="mt-2 text-ink-600">Thank you. We will get back to you by email shortly.</p>
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="mt-6 rounded-full bg-ink-900 px-6 py-2.5 text-sm font-semibold text-white"
              >
                Send another enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm font-semibold text-ink-800">
                  Full name
                  <input name="name" required maxLength={100} autoComplete="name" className={fieldClass} />
                </label>
                <label className="block text-sm font-semibold text-ink-800">
                  Email
                  <input name="email" type="email" required maxLength={150} autoComplete="email" className={fieldClass} />
                </label>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm font-semibold text-ink-800">
                  Phone / WhatsApp <span className="font-normal text-ink-400">(optional)</span>
                  <input name="phone" type="tel" maxLength={30} autoComplete="tel" className={fieldClass} />
                </label>
                <label className="block text-sm font-semibold text-ink-800">
                  What is this about?
                  <select name="service" defaultValue="General enquiry" className={fieldClass}>
                    <option>General enquiry</option>
                    {SERVICE_CATEGORIES.map((category) => (
                      <option key={category.id}>{category.eyebrow}</option>
                    ))}
                    <option>Shop / order support</option>
                  </select>
                </label>
              </div>
              <label className="block text-sm font-semibold text-ink-800">
                Message
                <textarea name="message" required minLength={10} maxLength={3000} rows={6} className={fieldClass} />
              </label>

              {status === 'error' && (
                <p role="alert" className="rounded-xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-gold-500 hover:text-ink-900 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Send className="h-4 w-4" />
                {status === 'sending' ? 'Sending...' : 'Send enquiry'}
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-4 text-sm">
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="flex items-start gap-3 rounded-2xl border border-ink-100 bg-white p-5 transition hover:border-gold-300"
          >
            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" />
            <span>
              <span className="block font-semibold text-ink-900">Email</span>
              <span className="text-ink-600">{SUPPORT_EMAIL}</span>
            </span>
          </a>
          <a
            href={COMPANY.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-3 rounded-2xl border border-ink-100 bg-white p-5 transition hover:border-gold-300"
          >
            <WhatsAppIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" />
            <span>
              <span className="block font-semibold text-ink-900">WhatsApp</span>
              <span className="text-ink-600">Faster replies during business hours</span>
            </span>
          </a>
          <a
            href={COMPANY.hub.mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-3 rounded-2xl border border-ink-100 bg-white p-5 transition hover:border-gold-300"
          >
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" />
            <span>
              <span className="block font-semibold text-ink-900">Nairobi Hub</span>
              <span className="text-ink-600">{COMPANY.hub.address}</span>
            </span>
          </a>
        </aside>
      </div>
    </section>
  );
}
