# IntaSend online payments setup (after IntaSend approves your account)

1. IntaSend dashboard: copy the **publishable key** (start with the test/sandbox one: ISPubKey_test_...).
2. Supabase > Edge Functions > Secrets, add:
   - `INTASEND_PUBLISHABLE_KEY` = the publishable key
   - `INTASEND_WEBHOOK_CHALLENGE` = any long random string
   - `USD_KES_RATE` = the same rate as the site (default 129; match VITE_USD_KES_RATE on Vercel)
3. Deploy both functions with **Verify JWT OFF**: `create-payment` and `intasend-webhook` (paste each index.ts).
4. IntaSend dashboard > Webhooks > add: URL `https://<project-ref>.supabase.co/functions/v1/intasend-webhook`, event `collection_event`, challenge = the same string as `INTASEND_WEBHOOK_CHALLENGE`.
5. Run the SQL migration `20261228090000_intasend_payments.sql` in the SQL Editor.
6. Vercel > Environment Variables: add `VITE_ONLINE_PAYMENTS` = `true`, then redeploy. Until then checkout stays WhatsApp-only.
7. Test in sandbox, then swap in the live publishable key.
