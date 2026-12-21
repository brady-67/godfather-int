# send-message setup (one time)

1. Africa's Talking (africastalking.com): create an account, create an app, copy the API key. Top up credit. Use username `sandbox` first to test for free.
2. Supabase > Edge Functions > Secrets, add: `AT_USERNAME`, `AT_API_KEY`, and optionally `AT_SENDER_ID` (only once approved by AT). `RESEND_API_KEY` and `FROM_EMAIL` are already set.
3. Deploy: Edge Functions > Deploy a new function > name `send-message`, paste index.ts. Leave "Verify JWT" ON.
