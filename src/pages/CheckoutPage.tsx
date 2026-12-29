import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, CreditCard, Loader2, MessageCircle, ShoppingBag, Smartphone, Wallet } from 'lucide-react';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { TextField } from '@/components/ui/TextField';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { useCart } from '@/contexts/CartContext';
import { COMPANY, whatsappLink } from '@/lib/company';
import { formatKes, formatPrice } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import { PAYMENT_METHODS, type ShippingDetails } from '@/lib/types';
import { variantLabel } from '@/lib/variants';
import { usePageMeta } from '@/hooks/usePageMeta';

const EMPTY_SHIPPING: ShippingDetails = {
  name: '',
  email: '',
  phone: '',
  address_line: '',
  city: '',
  postal_code: '',
  country: '',
  notes: '',
};

const ONLINE_PAYMENTS = import.meta.env.VITE_ONLINE_PAYMENTS === 'true';

const PAYMENT_ICONS = {
  wechat_pay: MessageCircle,
  alipay: Smartphone,
  paypal: Wallet,
  international_card: CreditCard,
} as const;

interface PlacedOrder {
  code: string;
  totalCents: number;
  whatsappUrl: string;
}

function isOrderResult(value: unknown): value is { tracking_code: string; total_cents: number } {
  if (typeof value !== 'object' || value === null) return false;
  const row = value as { tracking_code?: unknown; total_cents?: unknown };
  return typeof row.tracking_code === 'string' && typeof row.total_cents === 'number';
}

export function CheckoutPage() {
  usePageMeta({ title: 'Checkout', description: 'Complete your order.', noindex: true });
  const { items, subtotalCents, itemCount, setQuantity, removeItem, clearCart, reloadCatalog, catalogLoading, catalogError } =
    useCart();
  const [shipping, setShipping] = useState<ShippingDetails>(EMPTY_SHIPPING);
  const [payMode, setPayMode] = useState<'online' | 'whatsapp'>('online');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);

  const updateField = (field: keyof ShippingDetails) => (value: string) =>
    setShipping((prev) => ({ ...prev, [field]: value }));

  const useOnline = ONLINE_PAYMENTS && payMode === 'online';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (items.length === 0 || submitting) return;

    setSubmitting(true);
    setSubmitError(null);

    const details = {
      name: shipping.name.trim(),
      email: shipping.email.trim(),
      phone: shipping.phone.trim(),
      address_line: shipping.address_line.trim(),
      city: shipping.city.trim(),
      postal_code: shipping.postal_code.trim(),
      country: shipping.country.trim(),
      notes: shipping.notes.trim(),
    };

    // Save the order first so it gets a tracking code and shows up in "My orders".
    const { data, error } = await supabase.rpc('place_order', {
      p_items: items.map((item) => ({ product_id: item.product.id, quantity: item.quantity })),
      p_shipping: details,
      p_payment_method: useOnline ? 'intasend' : 'whatsapp',
    });

    if (error || !isOrderResult(data)) {
      setSubmitError(
        error?.message || 'We could not save your order right now. Please try again in a moment.',
      );
      setSubmitting(false);
      return;
    }

    if (useOnline) {
      const { data: pay, error: payError } = await supabase.functions.invoke('create-payment', {
        body: { tracking_code: data.tracking_code },
      });
      if (!payError && typeof pay?.url === 'string') {
        clearCart();
        window.location.assign(pay.url);
        return;
      }
      // Could not start the online payment: the order is saved, so fall back to WhatsApp below.
    }

    const lines = items.map(
      (item, index) =>
        `${index + 1}. ${item.product.name} x ${item.quantity} - ${formatPrice(item.lineTotalCents)}`,
    );
    const address = [details.address_line, details.city, details.postal_code, details.country]
      .filter(Boolean)
      .join(', ');

    const message = [
      `Hello ${COMPANY.name}, I have placed an order.`,
      '',
      `*Order ${data.tracking_code}*`,
      ...lines,
      '',
      `*Total:* ${formatPrice(data.total_cents)}`,
      '',
      '*Delivery details*',
      `Name: ${details.name}`,
      `Email: ${details.email}`,
      `Phone: ${details.phone}`,
      `Address: ${address}`,
      ...(details.notes ? [`Notes: ${details.notes}`] : []),
      '',
      `Track my order: ${window.location.origin}/track/${data.tracking_code}`,
      '',
      'Please confirm availability and how to pay. Thank you!',
    ].join('\n');

    const whatsappUrl = whatsappLink(message);
    setPlaced({ code: data.tracking_code, totalCents: data.total_cents, whatsappUrl });
    clearCart();
    void reloadCatalog();
    setSubmitting(false);
    // May be blocked by the browser; the confirmation screen has a button as a fallback.
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  if (placed) {
    return (
      <section className="mx-auto flex max-w-xl flex-col items-center gap-6 px-5 py-32 text-center sm:px-8 lg:py-40">
        <CheckCircle2 className="h-14 w-14 text-gold-600" />
        <div className="space-y-3">
          <h1 className="font-display text-4xl font-semibold text-ink-900">Your order is saved</h1>
          <p className="text-ink-600">
            Send it to us on WhatsApp so we can confirm availability and share payment details. Total{' '}
            <span className="font-semibold text-ink-900">{formatPrice(placed.totalCents)}</span>.
          </p>
        </div>
        <div className="w-full rounded-2xl border border-gold-200 bg-gold-50 px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-800">Tracking code</p>
          <p className="mt-2 select-all font-display text-3xl font-semibold tracking-wide text-ink-900">{placed.code}</p>
        </div>
        <a
          href={placed.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#25D366] px-8 py-4 text-base font-semibold text-white shadow-lg transition hover:brightness-95"
        >
          <WhatsAppIcon className="h-6 w-6" />
          Send order on WhatsApp
        </a>
        <div className="flex flex-wrap justify-center gap-3 text-sm font-semibold">
          <Link
            to={`/track/${placed.code}`}
            className="rounded-full border border-gold-400 bg-white px-6 py-3 text-ink-900 transition hover:bg-gold-50"
          >
            Track this order
          </Link>
          <Link to="/shop" className="rounded-full px-6 py-3 text-ink-600 transition hover:text-ink-900">
            Continue shopping
          </Link>
        </div>
      </section>
    );
  }

  if (!catalogLoading && items.length === 0) {
    return (
      <section className="mx-auto flex max-w-lg flex-col items-center gap-5 px-5 py-40 text-center sm:px-8">
        <ShoppingBag className="h-12 w-12 text-gold-600" />
        <h1 className="font-display text-4xl font-semibold text-ink-900">Your cart is empty</h1>
        <p className="text-ink-500">Add goods from the shop to begin your checkout.</p>
        <Link
          to="/shop"
          className="mt-2 rounded-full bg-ink-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gold-500 hover:text-ink-900"
        >
          Go to the shop
        </Link>
      </section>
    );
  }

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-8">
        <h1 className="text-4xl font-semibold text-ink-900 sm:text-5xl">Checkout</h1>
        <p className="mt-2 text-ink-500">Enter your delivery details and choose how you want to pay.</p>

        {catalogError && (
          <div className="mt-8 flex items-center gap-3 rounded-2xl border border-crimson-50 bg-crimson-50 px-5 py-4 text-crimson-700">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <p>{catalogError}</p>
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <form onSubmit={handleSubmit} className="space-y-6">
            <fieldset className="space-y-5 rounded-2xl border border-ink-100 bg-white p-5 sm:p-7">
              <legend className="font-sans text-lg font-semibold text-ink-900">Shipping details</legend>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField id="ship-name" label="Full name" value={shipping.name} onChange={updateField('name')} autoComplete="name" required />
                <TextField id="ship-email" label="Email" type="email" value={shipping.email} onChange={updateField('email')} autoComplete="email" required />
                <TextField id="ship-phone" label="Phone / WhatsApp number" type="tel" value={shipping.phone} onChange={updateField('phone')} autoComplete="tel" required />
                <TextField id="ship-country" label="Country" value={shipping.country} onChange={updateField('country')} autoComplete="country-name" required />
                <TextField id="ship-city" label="City" value={shipping.city} onChange={updateField('city')} autoComplete="address-level2" required />
                <TextField id="ship-postal" label="Postal code" value={shipping.postal_code} onChange={updateField('postal_code')} autoComplete="postal-code" required />
              </div>
              <TextField id="ship-address" label="Street address" value={shipping.address_line} onChange={updateField('address_line')} autoComplete="street-address" required />
              <TextField id="ship-notes" label="Order notes" value={shipping.notes} onChange={updateField('notes')} rows={3} placeholder="Optional delivery instructions" />
            </fieldset>

            <fieldset className="space-y-5 rounded-2xl border border-ink-100 bg-white p-5 sm:p-7">
              <legend className="font-sans text-lg font-semibold text-ink-900">Payment method</legend>
              {ONLINE_PAYMENTS ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {([
                    { id: 'online', label: 'Pay now', hint: 'M-Pesa, Airtel Money or card', Icon: CreditCard },
                    { id: 'whatsapp', label: 'Order via WhatsApp', hint: 'We confirm and share payment details', Icon: MessageCircle },
                  ] as const).map(({ id, label, hint, Icon }) => (
                    <label
                      key={id}
                      className={`flex cursor-pointer items-start gap-4 rounded-2xl border-2 p-5 transition ${
                        payMode === id ? 'border-ink-900 bg-ink-50/60' : 'border-ink-100 bg-white hover:border-ink-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payMode"
                        value={id}
                        checked={payMode === id}
                        onChange={() => setPayMode(id)}
                        className="mt-1"
                      />
                      <span>
                        <span className="flex items-center gap-2 font-semibold text-ink-900">
                          <Icon className="h-5 w-5 text-gold-700" /> {label}
                        </span>
                        <span className="mt-1 block text-sm text-ink-500">{hint}</span>
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <>
              <p className="text-sm text-ink-500">
                Online payments are launching soon. For now, send your order on WhatsApp and we will confirm everything and
                share payment details with you.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = PAYMENT_ICONS[method.id];
                  return (
                    <div
                      key={method.id}
                      aria-disabled="true"
                      className="coming-soon-card cursor-not-allowed rounded-2xl border-2 border-dashed border-gold-300 bg-gradient-to-br from-gold-50 via-white to-gold-50 p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-gold-700 shadow-sm ring-1 ring-gold-200">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-300">
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-300" />
                            <span className="relative h-1.5 w-1.5 rounded-full bg-gold-400" />
                          </span>
                          Coming soon
                        </span>
                      </div>
                      <p className="mt-4 font-semibold text-ink-700">{method.label}</p>
                      <p className="mt-1 text-sm text-ink-400">{method.hint}</p>
                    </div>
                  );
                })}
              </div>
                </>
              )}
            </fieldset>

            <div className="space-y-3">
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-2xl border border-crimson-50 bg-crimson-50 px-5 py-4 text-sm text-crimson-700"
                >
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                  <p>{submitError}</p>
                </div>
              )}
              <button
                type="submit"
                disabled={items.length === 0 || submitting}
                className={`inline-flex w-full items-center justify-center gap-3 rounded-lg ${useOnline ? 'bg-ink-900' : 'bg-[#25D366]'} px-8 py-4 text-base font-semibold text-white shadow-lg transition hover:brightness-95 disabled:opacity-60`}
              >
                {submitting ? <Loader2 className="h-6 w-6 animate-spin" /> : useOnline ? <CreditCard className="h-6 w-6" /> : <WhatsAppIcon className="h-6 w-6" />}
                {submitting ? 'Saving your order...' : useOnline ? `Pay now - ${formatPrice(subtotalCents)}` : `Place order and send on WhatsApp - ${formatPrice(subtotalCents)}`}
              </button>
              <p className="text-center text-xs text-ink-400">
                {useOnline
                  ? 'We save your order, then take you to a secure page to pay with M-Pesa or card. You are charged in KES.'
                  : 'We save your order and give you a tracking code, then open WhatsApp with the details ready to send.'}
              </p>
            </div>
          </form>

          <aside className="h-fit space-y-5 rounded-2xl border border-ink-100 bg-ink-50/50 p-5 sm:p-7 lg:sticky lg:top-28">
            <h2 className="font-sans text-lg font-semibold text-ink-900">Order summary</h2>
            <ul className="divide-y divide-ink-100">
              {items.map((item) => (
                <li key={item.product.id} className="flex gap-4 py-4">
                  <img src={item.product.image_url} alt="" className="h-16 w-16 shrink-0 rounded-lg bg-white object-contain p-1" />
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink-900">{item.product.name}</p>
                        {variantLabel(item.product) && <p className="text-xs text-ink-500">{variantLabel(item.product)}</p>}
                      </div>
                      <p className="text-sm font-semibold tabular-nums text-ink-900">{formatPrice(item.lineTotalCents)}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <QuantityStepper
                        label={`Quantity for ${item.product.name}`}
                        value={item.quantity}
                        max={Math.max(item.product.stock, 0)}
                        onChange={(next) => setQuantity(item.product.id, next)}
                      />
                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id)}
                        className="text-xs font-semibold text-ink-500 transition hover:text-crimson-600"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-ink-100 pt-5 text-sm">
              <div className="flex justify-between text-ink-600">
                <span>Items</span>
                <span>{itemCount}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-ink-900">
                <span>Total</span>
                <span>{formatPrice(subtotalCents)}</span>
              </div>
              <p className="text-right text-xs text-ink-500">approx. {formatKes(subtotalCents, 10)} (orders are charged in USD)</p>
            </div>
            {catalogLoading && <p className="text-xs text-ink-400">Refreshing live prices...</p>}
          </aside>
        </div>
      </section>
    </div>
  );
}
