import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { CopyButton, Field, trackingLink, whatsappHref } from '@/components/admin/orderUi';
import { Dialog } from '@/components/ui/Dialog';
import { TextField } from '@/components/ui/TextField';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { createManualOrder, type NewOrderInput } from '@/lib/admin-orders';
import { COMPANY } from '@/lib/company';
import { MANUAL_PAYMENT_METHODS, ORDER_TYPES, PAYMENT_STATUSES } from '@/lib/types';

const EMPTY: NewOrderInput = {
  customer_name: '',
  phone: '',
  email: '',
  service_type: 'goods',
  title: '',
  amount: '',
  currency: 'KES',
  payment_status: 'awaiting_payment',
  payment_method: 'mpesa',
  handled_by: '',
  expected_date: '',
  internal_notes: '',
};

interface NewOrderDialogProps {
  onClose: () => void;
  onCreated: () => void;
}

export function NewOrderDialog({ onClose, onCreated }: NewOrderDialogProps) {
  const [form, setForm] = useState<NewOrderInput>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<{ code: string; name: string; phone: string } | null>(null);

  const set = <K extends keyof NewOrderInput>(key: K, value: NewOrderInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const result = await createManualOrder(form);
      setCreated({ code: result.tracking_code, name: form.customer_name, phone: form.phone });
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the order.');
    } finally {
      setSaving(false);
    }
  };

  if (created) {
    const link = trackingLink(created.code);
    const message = `Hello ${created.name}, your order with ${COMPANY.name} is registered. Your tracking code is ${created.code}. Follow it here: ${link}`;
    return (
      <Dialog open onClose={onClose} title="Order created">
        <div className="space-y-6 overflow-y-auto px-6 py-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <div>
            <p className="text-sm text-ink-500">Tracking code</p>
            <p className="mt-1 font-display text-4xl font-semibold text-ink-900">{created.code}</p>
            <p className="mt-3 text-sm text-ink-500">
              Send this to {created.name}. They can follow the order at <span className="font-medium">{link}</span>
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <CopyButton text={created.code} label="Copy code" />
            <CopyButton text={link} label="Copy link" />
            <a
              href={whatsappHref(created.phone, message)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-gold-500 hover:text-ink-900"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Send on WhatsApp
            </a>
          </div>
          <div className="flex justify-center gap-3 border-t border-ink-100 pt-6">
            <button
              type="button"
              onClick={() => {
                setCreated(null);
                setForm(EMPTY);
              }}
              className="rounded-full border border-ink-200 px-5 py-2.5 text-sm font-semibold text-ink-700 hover:border-gold-400"
            >
              Create another
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-ink-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-gold-500 hover:text-ink-900"
            >
              Done
            </button>
          </div>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog open onClose={onClose} title="New order">
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="grid flex-1 gap-5 overflow-y-auto px-6 py-6 sm:grid-cols-2">
          <TextField id="no-name" label="Customer name" value={form.customer_name} onChange={(v) => set('customer_name', v)} required maxLength={120} />
          <TextField id="no-phone" label="Phone / WhatsApp" value={form.phone} onChange={(v) => set('phone', v)} required maxLength={40} type="tel" placeholder="0712 345 678" />
          <TextField id="no-email" label="Email (optional)" value={form.email} onChange={(v) => set('email', v)} maxLength={255} type="email" />
          <Field label="Kind of order">
            <select className="field" value={form.service_type} onChange={(e) => set('service_type', e.target.value)}>
              {ORDER_TYPES.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.label}
                </option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <TextField
              id="no-title"
              label="What is the order?"
              value={form.title}
              onChange={(v) => set('title', v)}
              required
              maxLength={200}
              placeholder="e.g. 20 smartphones from Guangzhou"
              hint="The customer sees this on the tracking page."
            />
          </div>
          <TextField id="no-amount" label="Amount (optional)" value={form.amount} onChange={(v) => set('amount', v)} type="number" placeholder="0" hint="Only you see this, not the customer." />
          <Field label="Currency">
            <select className="field" value={form.currency} onChange={(e) => set('currency', e.target.value)}>
              <option value="KES">KES</option>
              <option value="USD">USD</option>
            </select>
          </Field>
          <Field label="Payment status">
            <select className="field" value={form.payment_status} onChange={(e) => set('payment_status', e.target.value)}>
              {PAYMENT_STATUSES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Payment method">
            <select className="field" value={form.payment_method} onChange={(e) => set('payment_method', e.target.value)}>
              {MANUAL_PAYMENT_METHODS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          <TextField id="no-handled" label="Handled by (staff)" value={form.handled_by} onChange={(v) => set('handled_by', v)} maxLength={100} />
          <TextField id="no-expected" label="Expected date (optional)" value={form.expected_date} onChange={(v) => set('expected_date', v)} type="date" hint="Expected arrival or completion." />
          <div className="sm:col-span-2">
            <TextField id="no-notes" label="Internal notes (optional)" value={form.internal_notes} onChange={(v) => set('internal_notes', v)} rows={3} maxLength={2000} hint="Only staff see this." />
          </div>
          {error && (
            <p role="alert" className="rounded-2xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700 sm:col-span-2">
              {error}
            </p>
          )}
        </div>
        <footer className="flex justify-end gap-3 border-t border-ink-100 px-6 py-4">
          <button type="button" onClick={onClose} className="rounded-full border border-ink-200 px-5 py-2.5 text-sm font-semibold text-ink-700 hover:border-gold-400">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-gold-500 hover:text-ink-900 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Create order and get tracking code
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
