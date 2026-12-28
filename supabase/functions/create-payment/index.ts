// Starts an IntaSend hosted checkout (M-Pesa / card) for an order and returns the payment URL.
// The amount always comes from the saved order, never from the browser.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

function kenyanPhone(raw: string | null | undefined): string | undefined {
  const p = (raw ?? '').replace(/[\s\-()+]/g, '');
  if (/^254[17]\d{8}$/.test(p)) return p;
  if (/^0[17]\d{8}$/.test(p)) return '254' + p.slice(1);
  if (/^[17]\d{8}$/.test(p)) return '254' + p;
  return undefined;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  const publishableKey = Deno.env.get('INTASEND_PUBLISHABLE_KEY');
  if (!publishableKey) return json({ error: 'Online payments are not configured' }, 503);

  const body = await req.json().catch(() => null);
  const code = String(body?.tracking_code ?? '').trim();
  if (!code) return json({ error: 'Missing tracking code' }, 400);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: order } = await admin
    .from('orders')
    .select('tracking_code, total_cents, currency, payment_status, payment_method, recipient_name, recipient_email, recipient_phone, created_at')
    .eq('tracking_code', code)
    .maybeSingle();

  if (!order || order.payment_method !== 'intasend') return json({ error: 'Order not found' }, 404);
  if (order.payment_status === 'paid') return json({ error: 'Order is already paid' }, 409);
  if (Date.now() - new Date(order.created_at).getTime() > 48 * 3600 * 1000) return json({ error: 'This order is too old to pay online' }, 400);

  const rate = Number(Deno.env.get('USD_KES_RATE')) || 129;
  const amount = order.currency === 'KES' ? order.total_cents / 100 : order.currency === 'USD' ? Math.ceil((order.total_cents / 100) * rate) : NaN;
  if (!Number.isFinite(amount) || amount <= 0) return json({ error: 'Unsupported order currency' }, 400);

  const site = Deno.env.get('SITE_URL') || 'https://godfatherint.com';
  const [firstName, ...rest] = String(order.recipient_name || '').trim().split(/\s+/);
  const payload: Record<string, unknown> = {
    amount,
    currency: 'KES',
    email: order.recipient_email,
    first_name: firstName || 'Customer',
    last_name: rest.join(' '),
    api_ref: order.tracking_code,
    unique_api_ref: true,
    host: site,
    redirect_url: `${site}/track/${encodeURIComponent(order.tracking_code)}`,
  };
  const phone = kenyanPhone(order.recipient_phone);
  if (phone) payload.phone_number = phone;

  const res = await fetch('https://api.intasend.com/api/v1/checkout/', {
    method: 'POST',
    headers: { 'X-IntaSend-Public-API-Key': publishableKey, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || typeof data?.url !== 'string') {
    console.error('IntaSend checkout failed', res.status, JSON.stringify(data)?.slice(0, 300));
    return json({ error: 'Could not start the payment' }, 502);
  }
  return json({ url: data.url });
});
