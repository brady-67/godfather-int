# notify-order setup (one time)

1. Resend: create a free account at resend.com, make an API key. (Without a verified domain, Resend only delivers to the email you signed up with, which is fine for owner alerts.)
2. Supabase > Edge Functions > Secrets, add:
   - `RESEND_API_KEY` = your Resend key
   - `NOTIFY_EMAIL` = where alerts go (use the Resend signup email)
   - `WEBHOOK_SECRET` = any long random string
3. Deploy: `supabase functions deploy notify-order --no-verify-jwt`
   (or Dashboard > Edge Functions > New function, paste index.ts, turn OFF "Verify JWT")
4. Supabase > Database > Webhooks > Create:
   - Table `orders`, event `Insert`, type "Supabase Edge Functions", function `notify-order`
   - Add HTTP header `x-webhook-secret` with the same value as `WEBHOOK_SECRET`
5. Place a test order. The email should arrive within seconds.
