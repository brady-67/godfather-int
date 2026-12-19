/*
  # Allow the "whatsapp" payment method

  The checkout page saves orders with payment method 'whatsapp' (customer pays via WhatsApp),
  but the original `place_order` function and the `orders` table only accepted
  wechat_pay, alipay, paypal and international_card. This adds 'whatsapp' to both.

  Safe to run more than once. Run in Supabase > SQL Editor.
*/

-- 1. Table constraint
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_method_check;
ALTER TABLE orders ADD CONSTRAINT orders_payment_method_check CHECK (payment_method IN (
  'wechat_pay', 'alipay', 'paypal', 'international_card',
  'whatsapp',
  'mpesa', 'paybill', 'bank_transfer', 'cash', 'other'
));

-- 2. place_order: patch the allowed-methods list in the existing function definition
DO $$
DECLARE
  v_def text := pg_get_functiondef('public.place_order(jsonb, jsonb, text)'::regprocedure);
  v_new text;
BEGIN
  IF position('''whatsapp''' IN v_def) > 0 THEN
    RETURN; -- already allowed
  END IF;

  v_new := replace(
    v_def,
    '''international_card'')',
    '''international_card'', ''whatsapp'')'
  );

  IF v_new = v_def THEN
    RAISE EXCEPTION 'Could not patch place_order: allowed-methods list not found. Edit the function manually.';
  END IF;

  EXECUTE v_new;
END;
$$;
