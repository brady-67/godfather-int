# notify-status setup (one time)

Emails customers on every order update. Resend only sends to other people from a verified domain, so first:

1. Resend > Domains > Add `godfatherint.com`, then add the DNS records it shows at HostAfrica (DNS zone editor). Wait until it says Verified.
2. Supabase > Edge Functions > Secrets, add:
   - `FROM_EMAIL` = `Godfather International <orders@godfatherint.com>`
   - `REPLY_TO` = your support inbox (optional)
   (`RESEND_API_KEY` and `WEBHOOK_SECRET` are already set from notify-order.)
3. Deploy: `supabase functions deploy notify-status --no-verify-jwt`
   (or Dashboard > New function, paste index.ts, Verify JWT OFF)
4. Supabase > Database > Webhooks > Create: table `order_events`, event `Insert`, Edge Function `notify-status`, header `x-webhook-secret` = same secret.
5. In /admin change an order's status. The customer gets an email.
