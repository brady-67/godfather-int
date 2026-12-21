// Admin-only: sends email (Resend) and SMS (Africa's Talking) for one order, a test, or the whole mailing list.
// Called from the website admin via supabase.functions.invoke('send-message', { body }).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// Kenyan numbers (07.., 01.., 254..) become +254..; numbers already starting with + are kept.
function normalizePhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let p = raw.replace(/[\s\-()]/g, '');
  if (p.startsWith('+')) return /^\+\d{8,15}$/.test(p) ? p : null;
  if (p.startsWith('00')) p = '+' + p.slice(2);
  else if (p.startsWith('254')) p = '+' + p;
  else if (/^0[17]\d{8}$/.test(p)) p = '+254' + p.slice(1);
  else if (/^[17]\d{8}$/.test(p)) p = '+254' + p;
  else return null;
  return /^\+\d{8,15}$/.test(p) ? p : null;
}

const chunk = <T,>(arr: T[], n: number) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));

async function sendSms(numbers: string[], message: string) {
  const username = Deno.env.get('AT_USERNAME');
  const apiKey = Deno.env.get('AT_API_KEY');
  if (!username || !apiKey) return { sent: 0, failed: numbers.length, error: 'SMS not configured (AT_USERNAME / AT_API_KEY)' };
  const host = username === 'sandbox' ? 'api.sandbox.africastalking.com' : 'api.africastalking.com';
  let sent = 0;
  let failed = 0;
  let error: string | undefined;
  for (const group of chunk(numbers, 100)) {
    const form = new URLSearchParams({ username, to: group.join(','), message });
    const senderId = Deno.env.get('AT_SENDER_ID');
    if (senderId) form.set('from', senderId);
    const res = await fetch(`https://${host}/version1/messaging`, {
      method: 'POST',
      headers: { apiKey, Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
    });
    const text = await res.text();
    try {
      const recipients = JSON.parse(text)?.SMSMessageData?.Recipients ?? [];
      for (const r of recipients) (r.statusCode === 101 || r.status === 'Success' ? sent++ : failed++);
      if (recipients.length === 0) {
        failed += group.length;
        error = text.slice(0, 200);
      }
    } catch {
      failed += group.length;
      error = text.slice(0, 200);
    }
  }
  return { sent, failed, error };
}

async function sendEmails(emails: { to: string; subject: string; html: string }[]) {
  const key = Deno.env.get('RESEND_API_KEY');
  const from = Deno.env.get('FROM_EMAIL');
  if (!key || !from) return { sent: 0, failed: emails.length, error: 'Email not configured (RESEND_API_KEY / FROM_EMAIL)' };
  let sent = 0;
  let failed = 0;
  let error: string | undefined;
  for (const group of chunk(emails, 100)) {
    const res = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(group.map((e) => ({ from, to: [e.to], subject: e.subject, html: e.html }))),
    });
    if (res.ok) sent += group.length;
    else {
      failed += group.length;
      error = (await res.text()).slice(0, 200);
    }
  }
  return { sent, failed, error };
}

const wrap = (message: string, footer: string) =>
  `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#111">${esc(message).replace(/\n/g, '<br>')}${footer}
   <p style="margin-top:24px;color:#666;font-size:12px">Godfather International Trading LLC</p></div>`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  // Only signed-in admins may use this.
  const authHeader = req.headers.get('Authorization') ?? '';
  const caller = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: isAdmin } = await caller.rpc('is_admin');
  if (isAdmin !== true) return json({ error: 'Admins only' }, 403);
  const { data: userData } = await caller.auth.getUser(authHeader.replace(/^Bearer\s+/i, ''));

  const body = await req.json().catch(() => null);
  const message = String(body?.message ?? '').trim();
  const channels: string[] = Array.isArray(body?.channels) ? body.channels : [];
  const wantEmail = channels.includes('email');
  const wantSms = channels.includes('sms');
  if (!message || message.length > 1000 || (!wantEmail && !wantSms)) return json({ error: 'Message and a channel are required' }, 400);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const site = Deno.env.get('SITE_URL') || 'https://godfatherint.com';
  const subject = String(body?.subject ?? '').trim().slice(0, 150) || 'Update from Godfather International';
  const result: Record<string, unknown> = {};

  if (body.mode === 'order') {
    const { data: order } = await admin
      .from('orders')
      .select('tracking_code, recipient_name, recipient_email, recipient_phone')
      .eq('id', body.order_id)
      .single();
    if (!order) return json({ error: 'Order not found' }, 404);
    const link = `${site}/track/${encodeURIComponent(order.tracking_code)}`;
    if (wantEmail) {
      result.email = order.recipient_email
        ? await sendEmails([{ to: order.recipient_email, subject: `Order ${order.tracking_code}: update`, html: wrap(message, `<p><a href="${link}">Track your order</a></p>`) }])
        : { sent: 0, failed: 0, error: 'No email on this order' };
    }
    if (wantSms) {
      const phone = normalizePhone(order.recipient_phone);
      result.sms = phone ? await sendSms([phone], `${message}\nTrack: ${link}`) : { sent: 0, failed: 0, error: 'No valid phone on this order' };
    }
    return json(result);
  }

  if (body.mode === 'test') {
    if (wantEmail && userData?.user?.email) {
      result.email = await sendEmails([{ to: userData.user.email, subject: `[TEST] ${subject}`, html: wrap(message, '') }]);
    }
    if (wantSms) {
      const phone = normalizePhone(body.test_phone);
      result.sms = phone ? await sendSms([phone], message) : { sent: 0, failed: 0, error: 'Enter a valid test phone number' };
    }
    return json(result);
  }

  if (body.mode === 'bulk') {
    const { data: subs } = await admin
      .from('subscribers')
      .select('email, phone, sms_consent, unsubscribe_token')
      .eq('status', 'subscribed')
      .limit(5000);
    const list = subs ?? [];
    if (wantEmail) {
      result.email = await sendEmails(
        list.map((s) => ({
          to: s.email,
          subject,
          html: wrap(message, `<p style="margin-top:24px;font-size:12px"><a href="${site}/unsubscribe/${s.unsubscribe_token}">Unsubscribe</a></p>`),
        })),
      );
    }
    if (wantSms) {
      const numbers = [...new Set(list.filter((s) => s.sms_consent).map((s) => normalizePhone(s.phone)).filter((p): p is string => !!p))];
      result.sms = numbers.length ? await sendSms(numbers, message) : { sent: 0, failed: 0, error: 'No subscribers with SMS consent' };
    }
    return json(result);
  }

  return json({ error: 'Unknown mode' }, 400);
});
