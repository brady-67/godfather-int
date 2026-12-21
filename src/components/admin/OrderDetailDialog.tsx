import { useEffect, useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { CopyButton, Field, StageBadge, trackingLink, whatsappHref } from '@/components/admin/orderUi';
import { Dialog } from '@/components/ui/Dialog';
import { TextField } from '@/components/ui/TextField';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { fetchOrderEvents, updateOrder, type AdminOrder, type AdminOrderEvent } from '@/lib/admin-orders';
import { COMPANY } from '@/lib/company';
import { describeResult, sendMessage } from '@/lib/messaging';
import { formatDateTime, formatPrice } from '@/lib/format';
import { getOrderTypeLabel, getPaymentLabel, getStageLabel, getStagesFor, PAYMENT_STATUSES } from '@/lib/types';

interface OrderDetailDialogProps {
  order: AdminOrder;
  onClose: () => void;
  onChanged: () => void;
}

export function OrderDetailDialog({ order, onClose, onChanged }: OrderDetailDialogProps) {
  const stages = getStagesFor(order.service_type);
  const [status, setStatus] = useState(order.status);
  const [note, setNote] = useState('');
  const [expected, setExpected] = useState(order.expected_date ?? '');
  const [paymentStatus, setPaymentStatus] = useState(order.payment_status);
  const [handledBy, setHandledBy] = useState(order.handled_by);
  const [internalNotes, setInternalNotes] = useState(order.internal_notes);
  const [events, setEvents] = useState<AdminOrderEvent[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [notifying, setNotifying] = useState(false);
  const [sentInfo, setSentInfo] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchOrderEvents(order.id)
      .then((rows) => !cancelled && setEvents(rows))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [order.id]);

  const saveOrder = async (notify: boolean) => {
    setSaving(true);
    setNotifying(notify);
    setError('');
    setSaved(false);
    setSentInfo('');
    try {
      const noteText = note.trim();
      await updateOrder(order.id, {
        status,
        note,
        expected_date: expected,
        payment_status: paymentStatus,
        handled_by: handledBy,
        internal_notes: internalNotes,
      });
      setNote('');
      setSaved(true);
      setEvents(await fetchOrderEvents(order.id));
      onChanged();
      if (notify) {
        const firstName = order.recipient_name.split(' ')[0];
        const text = `Hello ${firstName}, update on your order ${order.tracking_code}: ${getStageLabel(order.service_type, status)}.${noteText ? ` ${noteText}` : ''}`;
        try {
          setSentInfo(describeResult(await sendMessage({ mode: 'order', order_id: order.id, message: text, channels: ['email', 'sms'] })));
        } catch (err) {
          setError(err instanceof Error ? `Saved, but the message was not sent: ${err.message}` : 'Saved, but the message was not sent.');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the update.');
    } finally {
      setSaving(false);
      setNotifying(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void saveOrder(false);
  };

  const link = trackingLink(order.tracking_code);
  const stageLabel = getStageLabel(order.service_type, order.status);
  const message = `Hello ${order.recipient_name}, an update on your order ${order.tracking_code} with ${COMPANY.name}: ${stageLabel}. Follow it here: ${link}`;
  const description = order.title || order.items_summary || getOrderTypeLabel(order.service_type);

  return (
    <Dialog open onClose={onClose} title={`Order ${order.tracking_code}`}>
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <StageBadge serviceType={order.service_type} status={order.status} />
              <span className="text-xs text-ink-500">
                {order.source === 'manual' ? 'Created by staff' : 'Website order'} · {getOrderTypeLabel(order.service_type)}
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              <CopyButton text={order.tracking_code} label="Copy code" />
              <CopyButton text={link} label="Copy link" />
              {order.recipient_phone && (
                <a
                  href={whatsappHref(order.recipient_phone, message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-gold-500 hover:text-ink-900"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Message customer
                </a>
              )}
            </div>

            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-ink-400">Order</dt>
                <dd className="font-medium text-ink-900">{description}</dd>
              </div>
              <div>
                <dt className="text-ink-400">Customer</dt>
                <dd className="font-medium text-ink-900">{order.recipient_name}</dd>
                <dd className="text-ink-600">{order.recipient_phone}</dd>
                {order.recipient_email && <dd className="text-ink-600">{order.recipient_email}</dd>}
              </div>
              {(order.city || order.country) && (
                <div>
                  <dt className="text-ink-400">Destination</dt>
                  <dd className="text-ink-900">{[order.city, order.country].filter(Boolean).join(', ')}</dd>
                </div>
              )}
              {order.total_cents > 0 && (
                <div>
                  <dt className="text-ink-400">Amount</dt>
                  <dd className="text-ink-900">
                    {formatPrice(order.total_cents, order.currency, false)} {order.currency} · {getPaymentLabel(order.payment_method)}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-ink-400">Placed</dt>
                <dd className="text-ink-900">{formatDateTime(order.created_at)}</dd>
              </div>
            </dl>

            <div>
              <h3 className="text-lg font-semibold">History</h3>
              <ol className="mt-3 space-y-4 border-l border-ink-200 pl-5">
                {[...events].reverse().map((item) => (
                  <li key={item.id} className="relative">
                    <span className="absolute -left-[1.6rem] top-1.5 h-2.5 w-2.5 rounded-full bg-gold-400" />
                    <p className="text-sm font-medium text-ink-900">{getStageLabel(order.service_type, item.status)}</p>
                    {item.note && <p className="text-sm text-ink-600">{item.note}</p>}
                    <p className="text-xs text-ink-400">{formatDateTime(item.created_at)}</p>
                  </li>
                ))}
                {events.length === 0 && <li className="text-sm text-ink-500">No history yet.</li>}
              </ol>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl border border-ink-100 bg-ink-50 p-6">
            <h3 className="text-lg font-semibold">Update this order</h3>
            <Field label="Stage">
              <select className="field" value={status} onChange={(e) => setStatus(e.target.value)}>
                {stages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {stage.label}
                  </option>
                ))}
              </select>
            </Field>
            <TextField
              id="od-note"
              label="Update for the customer (optional)"
              value={note}
              onChange={setNote}
              rows={3}
              maxLength={1000}
              hint="The customer sees this on the tracking page, e.g. 'Goods left Guangzhou on flight CZ123'."
            />
            <TextField id="od-expected" label="Expected date" value={expected} onChange={setExpected} type="date" hint="Expected arrival or completion. Clear it if unknown." />
            <Field label="Payment status" hint="Only staff see this.">
              <select className="field" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
                {PAYMENT_STATUSES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </Field>
            <TextField id="od-handled" label="Handled by (staff)" value={handledBy} onChange={setHandledBy} maxLength={100} />
            <TextField id="od-internal" label="Internal notes" value={internalNotes} onChange={setInternalNotes} rows={3} maxLength={2000} hint="Only staff see this." />

            {error && (
              <p role="alert" className="rounded-2xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700">
                {error}
              </p>
            )}
            {saved && !error && <p className="text-sm font-medium text-emerald-700">Saved. The customer can now see the update.</p>}

            {sentInfo && <p className="text-sm font-medium text-emerald-700">Message sent. {sentInfo}</p>}

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => void saveOrder(true)}
                className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-2.5 text-sm font-semibold text-ink-900 transition hover:bg-gold-300 disabled:opacity-60"
              >
                {saving && notifying && <Loader2 className="h-4 w-4 animate-spin" />}
                Save &amp; notify (email + SMS)
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-gold-500 hover:text-ink-900 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save update
              </button>
            </div>
          </form>
        </div>
      </div>
    </Dialog>
  );
}
