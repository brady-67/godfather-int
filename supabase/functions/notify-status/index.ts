// Emails the customer every time an order gets a new update (order_events INSERT).
// Needs a verified sending domain in Resend and the FROM_EMAIL secret. See README.md.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const LABELS: Record<string, string> = {
  placed: 'Order received',
  purchased: 'Goods purchased',
  at_facility: 'Arrived at our China facility',
  shipped: 'Shipped',
  in_transit: 'In transit',
  arrived: 'Arrived',
  delivered: 'Delivered',
  in_progress: 'In progress',
  awaiting_decision: 'Awaiting decision',
  completed: 'Completed',
};

Deno.serve(async (req) => {
  if (req.headers.get('x-webhook-secret') !== Deno.env.get('WEBHOOK_SECRET')) {
    return new Response('Unauthorized', { status: 401 });
  }
  const from = Deno.env.get('FROM_EMAIL');
  if (!from) return new Response('Skipped: FROM_EMAIL not set (verify your domain in Resend first)', { status: 200 });

  const payload = await req.json().catch(() => null);
  const event = payload?.record;
  if (payload?.type !== 'INSERT' || payload?.table !== 'order_events' || !event) {
    return new Response('Ignored', { status: 200 });
  }

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: order } = await supabase
    .from('orders')
    .select('tracking_code, title, recipient_name, recipient_email, expected_date')
    .eq('id', event.order_id)
    .single();
  if (!order?.recipient_email) return new Response('No email on order', { status: 200 });

  const site = Deno.env.get('SITE_URL') || 'https://godfatherint.com';
  const label = LABELS[event.status] || event.status;
  const link = `${site}/track/${encodeURIComponent(order.tracking_code)}`;
  const first = String(order.recipient_name || '').split(' ')[0] || 'there';

  const html = `
    <p>Hi ${esc(first)},</p>
    <p>Update on your order <b>${esc(order.tracking_code)}</b>${order.title ? ` (${esc(order.title)})` : ''}:</p>
    <h2 style="margin:8px 0">${esc(label)}</h2>
    ${event.note && event.note !== 'Order received' ? `<p>${esc(event.note)}</p>` : ''}
    ${order.expected_date ? `<p>Expected date: <b>${esc(order.expected_date)}</b></p>` : ''}
    <p><a href="${link}">Track your order</a></p>
    <p>Godfather International Trading LLC</p>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [order.recipient_email],
      reply_to: Deno.env.get('REPLY_TO') || undefined,
      subject: `Order ${order.tracking_code}: ${label}`,
      html,
    }),
  });
  return new Response(await res.text(), { status: res.ok ? 200 : 502 });
});
