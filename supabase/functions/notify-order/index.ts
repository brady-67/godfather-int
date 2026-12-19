// Emails the owner whenever a new website order is saved.
// Wired up with a Supabase Database Webhook on orders (INSERT). See supabase/functions/notify-order/README.md.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

Deno.serve(async (req) => {
  if (req.headers.get('x-webhook-secret') !== Deno.env.get('WEBHOOK_SECRET')) {
    return new Response('Unauthorized', { status: 401 });
  }

  const payload = await req.json().catch(() => null);
  const order = payload?.record;
  if (payload?.type !== 'INSERT' || payload?.table !== 'orders' || !order) {
    return new Response('Ignored', { status: 200 });
  }
  if (order.source === 'manual') return new Response('Manual order, skipped', { status: 200 });

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: items } = await supabase
    .from('order_items')
    .select('product_name, quantity, unit_price_cents')
    .eq('order_id', order.id);

  const money = (cents: number) => `${order.currency || 'USD'} ${(cents / 100).toFixed(2)}`;
  const rows = (items ?? [])
    .map((i) => `<li>${esc(i.product_name)} x ${i.quantity} (${money(i.unit_price_cents * i.quantity)})</li>`)
    .join('');
  const phoneDigits = String(order.recipient_phone || '').replace(/[^\d]/g, '');
  const site = Deno.env.get('SITE_URL') || 'https://godfatherint.com';

  const html = `
    <h2>New order ${esc(order.tracking_code)}</h2>
    <p><b>Total:</b> ${money(order.total_cents)}</p>
    <ul>${rows || '<li>(items not found)</li>'}</ul>
    <p><b>Customer:</b> ${esc(order.recipient_name)}<br>
       <b>Phone:</b> ${esc(order.recipient_phone)} ${phoneDigits ? `(<a href="https://wa.me/${phoneDigits}">WhatsApp</a>)` : ''}<br>
       <b>Email:</b> ${esc(order.recipient_email)}<br>
       <b>Deliver to:</b> ${esc([order.address_line, order.city, order.postal_code, order.country].filter(Boolean).join(', '))}</p>
    ${order.notes ? `<p><b>Notes:</b> ${esc(order.notes)}</p>` : ''}
    <p><a href="${site}/admin">Open admin</a> | <a href="${site}/track/${esc(order.tracking_code)}">Tracking page</a></p>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: Deno.env.get('FROM_EMAIL') || 'Godfather Orders <onboarding@resend.dev>',
      to: [Deno.env.get('NOTIFY_EMAIL')],
      subject: `New order ${order.tracking_code} - ${money(order.total_cents)}`,
      html,
    }),
  });

  return new Response(await res.text(), { status: res.ok ? 200 : 502 });
});
