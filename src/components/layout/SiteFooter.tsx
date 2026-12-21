import { Link } from 'react-router-dom';
import { Clock, Facebook, Globe, Instagram, Mail, MapPin } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { COMPANY } from '@/lib/company';
import { SubscribeForm } from '@/components/layout/SubscribeForm';

function TikTokIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19.6 6.7a5.2 5.2 0 0 1-3.2-1.1A5.2 5.2 0 0 1 14.9 2h-3.3v13.1a2.7 2.7 0 1 1-2.7-2.7c.3 0 .5 0 .8.1V9.1a6 6 0 0 0-.8-.1 6 6 0 1 0 6 6V8.6a8.5 8.5 0 0 0 4.9 1.6V6.9c-.1 0-.1-.1-.2-.2Z" />
    </svg>
  );
}

const LEGAL_LINKS = [
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms' },
  { to: '/returns', label: 'Returns Policy' },
];

export function SiteFooter() {
  const socials = [
    { href: COMPANY.socials.instagram, label: 'Instagram', icon: Instagram },
    { href: COMPANY.socials.tiktok, label: 'TikTok', icon: TikTokIcon },
    { href: COMPANY.socials.facebook, label: 'Facebook', icon: Facebook },
  ].filter((social) => social.href);

  return (
    <footer className="relative overflow-hidden border-t border-gold-400/30 bg-ink-900 text-ink-200">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-5">
          <img src="/images/logo.webp" alt={COMPANY.name} width={512} height={512} loading="lazy" className="h-24 w-24 rounded-full" />
          <p className="max-w-xs text-sm leading-relaxed text-ink-200">
            Global sourcing, logistics, travel and immigration support, and a curated shop of quality goods for
            clients on every continent.
          </p>
          <p className="font-display text-base font-semibold text-gold-300">Trade the world with confidence.</p>
          {socials.length > 0 && (
            <ul className="flex items-center gap-3">
              {socials.map(({ href, label, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${COMPANY.name} on ${label}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-ink-100 transition hover:bg-gold-400 hover:text-ink-900"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="mb-5 text-lg font-semibold text-white">Explore</h3>
          <ul className="space-y-3 text-sm">
            {[
              { to: '/', label: 'Home' },
              { to: '/services', label: 'Services' },
              { to: '/shop', label: 'Shop' },
              { to: '/track', label: 'Track Order' },
              { to: '/about', label: 'About' },
              { to: '/contact', label: 'Contact' },
            ].map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-ink-200 transition hover:text-gold-300">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-5 text-lg font-semibold text-white">Contact</h3>
          <ul className="space-y-4 text-sm text-ink-200">
            <li>
              <a
                href={COMPANY.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 font-semibold text-white hover:text-gold-300"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                Chat with us on WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${COMPANY.email}`} className="flex items-center gap-3 transition hover:text-gold-300">
                <Mail className="h-4 w-4 shrink-0 text-gold-300" />
                {COMPANY.email}
              </a>
            </li>
            <li>
              <a
                href={COMPANY.hub.mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 transition hover:text-gold-300"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <span>
                  <span className="block font-semibold text-white">{COMPANY.hub.name}</span>
                  {COMPANY.hub.building}, {COMPANY.hub.area}, {COMPANY.hub.city}
                </span>
              </a>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
              <span>
                <span className="block font-semibold text-white">Business hours</span>
                {COMPANY.hours.short}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Globe className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
              <span>
                <span className="block font-semibold text-white">Headquarters</span>
                {COMPANY.headquarters}
              </span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-5 text-lg font-semibold text-white">Payments</h3>
          <p className="mb-4 text-sm text-ink-200">We accept the payment methods our international clients prefer.</p>
          <div className="flex flex-wrap gap-2">
            {['WeChat Pay', 'Alipay', 'PayPal', 'Visa', 'Mastercard', 'Amex'].map((label) => (
              <span
                key={label}
                className="rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-medium text-ink-100"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_2fr] lg:items-center">
          <div>
            <h3 className="text-lg font-semibold text-white">Stay in the loop</h3>
            <p className="mt-1 text-sm text-ink-200">New products, shipping offers and updates, straight to you.</p>
          </div>
          <SubscribeForm />
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-6 text-xs text-ink-300 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:pr-24">
          <p className="leading-relaxed">
            <span className="block">
              &copy; {COMPANY.foundedYear}&ndash;{new Date().getFullYear()} {COMPANY.name}.
            </span>
            <span className="block">All rights reserved.</span>
          </p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <Link key={link.to} to={link.to} className="font-medium text-ink-200 transition hover:text-gold-300">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
