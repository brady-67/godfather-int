/*
  # Online payments via IntaSend

  - Adds 'intasend' as an allowed payment method (table constraint + place_order).
  - Adds payment_ref and paid_at to orders (filled in by the IntaSend webhook).
  Safe to run more than once.
*/

ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_ref text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS paid_at timestamptz;

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_method_check;
ALTER TABLE orders ADD CONSTRAINT orders_payment_method_check CHECK (payment_method IN (
  'wechat_pay', 'alipay', 'paypal', 'international_card',
  'whatsapp', 'intasend',
  'mpesa', 'paybill', 'bank_transfer', 'cash', 'other'
));

DO $$
DECLARE
  v_def text := pg_get_functiondef('public.place_order(jsonb, jsonb, text)'::regprocedure);
  v_new text;
BEGIN
  IF position('''intasend''' IN v_def) > 0 THEN
    RETURN;
  END IF;

  v_new := replace(v_def, '''whatsapp'')', '''whatsapp'', ''intasend'')');

  IF v_new = v_def THEN
    RAISE EXCEPTION 'Could not patch place_order: allowed-methods list not found. Edit the function manually.';
  END IF;

  EXECUTE v_new;
END;
$$;
