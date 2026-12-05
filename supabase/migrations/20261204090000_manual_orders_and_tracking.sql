/*
  # Manual orders and richer order tracking

  1. Changes to `orders`
     - Orders can now be created by staff for customers who did not order on the website
       (`user_id` is allowed to be empty).
     - New stages: goods orders go through purchased, at China facility, shipped, in transit,
       arrived and delivered; visa and other service orders go through in progress,
       awaiting decision and completed.
     - New columns: `source` (website or manual), `service_type`, `title`, `expected_date`.
     - More payment methods for manual orders (M-Pesa, Paybill, bank transfer, cash, other).

  2. New tables (no direct access for site visitors, read and written only through the functions below)
     - `order_events`: the update history shown to the customer on the tracking page.
     - `order_private`: staff-only details (who handled the order, internal notes).

  3. New functions
     - `admin_list_orders()`, `admin_get_order_events(id)`, `admin_create_order(data)`, `admin_update_order(id, data)`.
       All of them check that the caller is an admin.
     - `track_order(code)` now returns the update history and expected date, and no longer returns
       the amount or payment details.

  Run this once in Supabase > SQL Editor, after the earlier setup.
*/

-- 1. Orders ------------------------------------------------------------------------------

ALTER TABLE orders ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_method_check;

UPDATE orders SET status = 'placed' WHERE status = 'confirmed';
UPDATE orders SET status = 'purchased' WHERE status = 'preparing';

ALTER TABLE orders ADD CONSTRAINT orders_status_check CHECK (status IN (
  'placed', 'purchased', 'at_facility', 'shipped', 'in_transit', 'arrived', 'delivered',
  'in_progress', 'awaiting_decision', 'completed'
));

ALTER TABLE orders ADD CONSTRAINT orders_payment_method_check CHECK (payment_method IN (
  'wechat_pay', 'alipay', 'paypal', 'international_card',
  'mpesa', 'paybill', 'bank_transfer', 'cash', 'other'
));

ALTER TABLE orders ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'website';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS service_type text NOT NULL DEFAULT 'shop';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS title text NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS expected_date date;

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_source_check;
ALTER TABLE orders ADD CONSTRAINT orders_source_check CHECK (source IN ('website', 'manual'));

ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_service_type_check;
ALTER TABLE orders ADD CONSTRAINT orders_service_type_check CHECK (service_type IN (
  'shop', 'goods', 'express', 'sea_freight', 'visa', 'sourcing', 'other'
));

-- 2. Update history and staff-only details ---------------------------------------------------

CREATE TABLE IF NOT EXISTS order_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status text NOT NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS order_events_order_idx ON order_events (order_id, created_at);

ALTER TABLE order_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON order_events FROM anon, authenticated;

CREATE TABLE IF NOT EXISTS order_private (
  order_id uuid PRIMARY KEY REFERENCES orders(id) ON DELETE CASCADE,
  handled_by text NOT NULL DEFAULT '',
  internal_notes text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE order_private ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON order_private FROM anon, authenticated;

-- Every new order (website or manual) starts its history with "Order received"
CREATE OR REPLACE FUNCTION log_first_order_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO order_events (order_id, status, note, created_at)
  VALUES (NEW.id, NEW.status, 'Order received', NEW.created_at);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS orders_first_event ON orders;
CREATE TRIGGER orders_first_event
  AFTER INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION log_first_order_event();

-- Give orders that already exist a first history entry
INSERT INTO order_events (order_id, status, note, created_at)
SELECT o.id, o.status, 'Order received', o.created_at
FROM orders o
WHERE NOT EXISTS (SELECT 1 FROM order_events e WHERE e.order_id = o.id);

-- 3. Helpers ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION order_status_allowed(p_service text, p_status text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_service IN ('visa', 'sourcing', 'other')
      THEN p_status IN ('placed', 'in_progress', 'awaiting_decision', 'completed')
    ELSE p_status IN ('placed', 'purchased', 'at_facility', 'shipped', 'in_transit', 'arrived', 'delivered')
  END;
$$;

-- 4. Admin functions ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION admin_list_orders()
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Not allowed.';
  END IF;

  RETURN coalesce((
    SELECT json_agg(row_to_json(t) ORDER BY t.created_at DESC)
    FROM (
      SELECT
        o.id, o.tracking_code, o.status, o.source, o.service_type, o.title,
        o.payment_status, o.payment_method, o.total_cents, o.currency,
        o.recipient_name, o.recipient_email, o.recipient_phone, o.city, o.country,
        o.expected_date, o.created_at, o.updated_at,
        coalesce(p.handled_by, '') AS handled_by,
        coalesce(p.internal_notes, '') AS internal_notes,
        coalesce((
          SELECT string_agg(i.product_name || ' x' || i.quantity, ', ' ORDER BY i.product_name)
          FROM order_items i WHERE i.order_id = o.id
        ), '') AS items_summary
      FROM orders o
      LEFT JOIN order_private p ON p.order_id = o.id
      ORDER BY o.created_at DESC
      LIMIT 1000
    ) t
  ), '[]'::json);
END;
$$;

CREATE OR REPLACE FUNCTION admin_get_order_events(p_id uuid)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Not allowed.';
  END IF;

  RETURN coalesce((
    SELECT json_agg(
      json_build_object('id', e.id, 'status', e.status, 'note', e.note, 'created_at', e.created_at)
      ORDER BY e.created_at, e.id
    )
    FROM order_events e
    WHERE e.order_id = p_id
  ), '[]'::json);
END;
$$;

CREATE OR REPLACE FUNCTION admin_create_order(p_data jsonb)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text := trim(coalesce(p_data->>'customer_name', ''));
  v_phone text := trim(coalesce(p_data->>'phone', ''));
  v_email text := trim(coalesce(p_data->>'email', ''));
  v_service text := coalesce(p_data->>'service_type', '');
  v_title text := trim(coalesce(p_data->>'title', ''));
  v_currency text := coalesce(nullif(p_data->>'currency', ''), 'KES');
  v_payment_status text := coalesce(nullif(p_data->>'payment_status', ''), 'awaiting_payment');
  v_payment_method text := coalesce(nullif(p_data->>'payment_method', ''), 'other');
  v_amount numeric := coalesce(nullif(p_data->>'amount', ''), '0')::numeric;
  v_expected date := nullif(p_data->>'expected_date', '')::date;
  v_city text := trim(coalesce(p_data->>'city', ''));
  v_country text := trim(coalesce(p_data->>'country', ''));
  v_handled_by text := trim(coalesce(p_data->>'handled_by', ''));
  v_internal text := trim(coalesce(p_data->>'internal_notes', ''));
  v_code text;
  v_id uuid;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Not allowed.';
  END IF;

  IF v_name = '' OR length(v_name) > 120 THEN
    RAISE EXCEPTION 'Please enter the customer name (up to 120 characters).';
  END IF;
  IF v_phone = '' OR length(v_phone) > 40 THEN
    RAISE EXCEPTION 'Please enter the customer phone number.';
  END IF;
  IF length(v_email) > 255 THEN
    RAISE EXCEPTION 'The email address is too long.';
  END IF;
  IF v_service NOT IN ('goods', 'express', 'sea_freight', 'visa', 'sourcing', 'other') THEN
    RAISE EXCEPTION 'Please choose what kind of order this is.';
  END IF;
  IF v_title = '' OR length(v_title) > 200 THEN
    RAISE EXCEPTION 'Please describe the order (up to 200 characters).';
  END IF;
  IF v_currency NOT IN ('KES', 'USD') THEN
    RAISE EXCEPTION 'Currency must be KES or USD.';
  END IF;
  IF v_payment_status NOT IN ('awaiting_payment', 'deposit_paid', 'paid', 'refunded') THEN
    RAISE EXCEPTION 'Unknown payment status.';
  END IF;
  IF v_payment_method NOT IN ('mpesa', 'paybill', 'bank_transfer', 'cash', 'other') THEN
    RAISE EXCEPTION 'Unknown payment method.';
  END IF;
  IF v_amount < 0 OR v_amount > 100000000 THEN
    RAISE EXCEPTION 'The amount is not valid.';
  END IF;
  IF length(v_city) > 120 OR length(v_country) > 120 OR length(v_handled_by) > 100 OR length(v_internal) > 2000 THEN
    RAISE EXCEPTION 'One of the fields is too long.';
  END IF;

  LOOP
    v_code := 'GIT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM orders WHERE tracking_code = v_code);
  END LOOP;

  INSERT INTO orders (
    tracking_code, user_id, status, payment_method, payment_status, total_cents, currency,
    recipient_name, recipient_email, recipient_phone, address_line, city, postal_code, country, notes,
    source, service_type, title, expected_date
  ) VALUES (
    v_code, NULL, 'placed', v_payment_method, v_payment_status, round(v_amount * 100)::integer, v_currency,
    v_name, v_email, v_phone, '', v_city, '', v_country, '',
    'manual', v_service, v_title, v_expected
  )
  RETURNING id INTO v_id;

  INSERT INTO order_private (order_id, handled_by, internal_notes)
  VALUES (v_id, v_handled_by, v_internal);

  RETURN json_build_object('id', v_id, 'tracking_code', v_code);
END;
$$;

CREATE OR REPLACE FUNCTION admin_update_order(p_id uuid, p_data jsonb)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order orders%ROWTYPE;
  v_status text;
  v_note text := trim(coalesce(p_data->>'note', ''));
  v_payment_status text;
  v_expected date;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Not allowed.';
  END IF;

  SELECT * INTO v_order FROM orders WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That order no longer exists.';
  END IF;

  v_status := coalesce(nullif(p_data->>'status', ''), v_order.status);
  IF NOT order_status_allowed(v_order.service_type, v_status) THEN
    RAISE EXCEPTION 'That stage does not apply to this kind of order.';
  END IF;

  v_payment_status := coalesce(nullif(p_data->>'payment_status', ''), v_order.payment_status);
  IF v_payment_status NOT IN ('awaiting_payment', 'deposit_paid', 'paid', 'refunded') THEN
    RAISE EXCEPTION 'Unknown payment status.';
  END IF;

  IF length(v_note) > 1000 THEN
    RAISE EXCEPTION 'The update note is too long (1000 characters at most).';
  END IF;
  IF length(coalesce(p_data->>'handled_by', '')) > 100 OR length(coalesce(p_data->>'internal_notes', '')) > 2000 THEN
    RAISE EXCEPTION 'One of the fields is too long.';
  END IF;

  IF jsonb_exists(p_data, 'expected_date') THEN
    v_expected := nullif(p_data->>'expected_date', '')::date;
  ELSE
    v_expected := v_order.expected_date;
  END IF;

  UPDATE orders
  SET status = v_status,
      payment_status = v_payment_status,
      expected_date = v_expected,
      updated_at = now()
  WHERE id = p_id;

  IF v_status <> v_order.status OR v_note <> '' THEN
    INSERT INTO order_events (order_id, status, note) VALUES (p_id, v_status, v_note);
  END IF;

  INSERT INTO order_private (order_id, handled_by, internal_notes)
  VALUES (p_id, trim(coalesce(p_data->>'handled_by', '')), trim(coalesce(p_data->>'internal_notes', '')))
  ON CONFLICT (order_id) DO UPDATE
  SET handled_by = CASE WHEN jsonb_exists(p_data, 'handled_by') THEN excluded.handled_by ELSE order_private.handled_by END,
      internal_notes = CASE WHEN jsonb_exists(p_data, 'internal_notes') THEN excluded.internal_notes ELSE order_private.internal_notes END,
      updated_at = now();

  RETURN json_build_object('id', p_id, 'status', v_status);
END;
$$;

REVOKE EXECUTE ON FUNCTION admin_list_orders() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION admin_get_order_events(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION admin_create_order(jsonb) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION admin_update_order(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION admin_list_orders() TO authenticated;
GRANT EXECUTE ON FUNCTION admin_get_order_events(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION admin_create_order(jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION admin_update_order(uuid, jsonb) TO authenticated;

-- 5. Public tracking: stage, updates and expected date only ----------------------------------

CREATE OR REPLACE FUNCTION track_order(p_code text)
RETURNS json
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT json_build_object(
    'tracking_code', o.tracking_code,
    'status', o.status,
    'service_type', o.service_type,
    'title', o.title,
    'city', o.city,
    'country', o.country,
    'created_at', o.created_at,
    'updated_at', o.updated_at,
    'expected_date', o.expected_date,
    'items', coalesce((
      SELECT json_agg(json_build_object('name', i.product_name, 'quantity', i.quantity) ORDER BY i.product_name)
      FROM order_items i
      WHERE i.order_id = o.id
    ), '[]'::json),
    'events', coalesce((
      SELECT json_agg(
        json_build_object('status', e.status, 'note', e.note, 'created_at', e.created_at)
        ORDER BY e.created_at, e.id
      )
      FROM order_events e
      WHERE e.order_id = o.id
    ), '[]'::json)
  )
  FROM orders o
  WHERE o.tracking_code = upper(trim(p_code))
  LIMIT 1;
$$;

REVOKE EXECUTE ON FUNCTION track_order(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION track_order(text) TO anon, authenticated;
