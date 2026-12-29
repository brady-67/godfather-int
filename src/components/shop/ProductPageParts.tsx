import { Link } from 'react-router-dom';
import { ChevronRight, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import { ProductTile } from '@/components/shop/ProductTile';
import { COMPANY } from '@/lib/company';
import type { Listing } from '@/lib/listings';
import { getShippingLabel } from '@/lib/shipping';
import type { Product } from '@/lib/types';

export function Breadcrumbs({ trail }: { trail: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-ink-500">
      {trail.map((crumb, index) => (
        <span key={crumb.label} className="flex items-center gap-1">
          {index > 0 && <ChevronRight className="h-4 w-4 text-ink-300" aria-hidden="true" />}
          {crumb.to ? (
            <Link to={crumb.to} className="hover:text-ink-900 hover:underline">
              {crumb.label}
            </Link>
          ) : (
            <span aria-current="page" className="text-ink-900">
              {crumb.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function DeliveryNotes({ product }: { product: Pick<Product, 'slug' | 'category' | 'stock'> }) {
  return (
    <ul className="divide-y divide-ink-100 rounded-xl border border-ink-100 text-sm">
      <li className="flex gap-3 p-4">
        <Truck className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" aria-hidden="true" />
        <div>
          <p className="font-semibold text-ink-900">Ships worldwide</p>
          <p className="text-ink-500">{product.stock > 0 ? getShippingLabel(product) : 'Ask us on WhatsApp about restocking'}</p>
        </div>
      </li>
      <li className="flex gap-3 p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" aria-hidden="true" />
        <div>
          <p className="font-semibold text-ink-900">Secure checkout</p>
          <p className="text-ink-500">Every order gets a tracking code you can follow on the Track Order page.</p>
        </div>
      </li>
      <li className="flex gap-3 p-4">
        <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" aria-hidden="true" />
        <div>
          <p className="font-semibold text-ink-900">Questions before you buy</p>
          <p className="text-ink-500">Message us on WhatsApp, {COMPANY.hours.short}.</p>
        </div>
      </li>
    </ul>
  );
}

export function RelatedRow({ title, listings }: { title: string; listings: Listing[] }) {
  if (listings.length === 0) return null;
  return (
    <section className="mt-16 border-t border-ink-100 pt-10" aria-label={title}>
      <h2 className="font-sans !text-xl font-semibold text-ink-900 sm:!text-2xl">{title}</h2>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {listings.map((listing) => (
          <ProductTile key={listing.key} listing={listing} />
        ))}
      </div>
    </section>
  );
}
