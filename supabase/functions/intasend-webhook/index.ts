// Receives IntaSend collection_event webhooks and marks the matching order as paid.
// Auth: IntaSend sends the secret "challenge" you set on the webhook in the body.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const ok = (msg: string) => new Response(msg, { status: 200 });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return ok('ok');

  const event = await req.json().catch(() => null);
  const secret = Deno.env.get('INTASEND_WEBHOOK_CHALLENGE');
  if (!secret || event?.challenge !== secret) return new Response('Unauthorized', { status: 401 });

  if (event.topic && event.topic !== 'collection_event') return ok('ignored');
  if (event.state !== 'COMPLETE') return ok('not complete yet'); // pending / processing / failed

  const code = String(event.api_ref ?? '').trim();
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: order } = await admin
    .from('orders')
    .select('id, status, total_cents, currency, payment_status')
    .eq('tracking_code', code)
    .maybeSingle();
  if (!order) return ok('unknown order'); // 200 so IntaSend does not keep retrying
  if (order.payment_status === 'paid') return ok('already paid');

  // Make sure the amount and currency are what we expected before releasing anything.
  const rate = Number(Deno.env.get('USD_KES_RATE')) || 129;
  const expected = order.currency === 'KES' ? order.total_cents / 100 : Math.ceil((order.total_cents / 100) * rate);
  const value = Number(event.value);
  if (event.currency !== 'KES' || !(value >= expected - 1)) {
    await admin.from('order_events').insert({
      order_id: order.id,
      status: order.status,
      note: `Payment of ${event.currency} ${event.value} received (invoice ${event.invoice_id}) does not match the expected KES ${expected}. Check IntaSend.`,
    });
    return ok('amount mismatch');
  }

  const { data: updated } = await admin
    .from('orders')
    .update({ payment_status: 'paid', payment_ref: event.invoice_id ?? null, paid_at: new Date().toISOString() })
    .eq('id', order.id)
    .neq('payment_status', 'paid')
    .select('id');

  if (updated && updated.length > 0) {
    await admin.from('order_events').insert({
      order_id: order.id,
      status: order.status,
      note: `Payment received online (${event.provider ?? 'IntaSend'}, invoice ${event.invoice_id}).`,
    });
  }
  return ok('paid');
});
