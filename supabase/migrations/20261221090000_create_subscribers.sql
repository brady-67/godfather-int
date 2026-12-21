/*
  # Mailing list

  - `subscribers` table (email, optional name/phone, SMS consent, unsubscribe token).
  - Visitors can only sign up / unsubscribe through two functions; they cannot read the table.
  - Admins can read the list.
  Safe to run more than once.
*/

CREATE TABLE IF NOT EXISTS subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  name text,
  phone text,
  source text NOT NULL DEFAULT 'footer',
  sms_consent boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'subscribed' CHECK (status IN ('subscribed', 'unsubscribed')),
  unsubscribe_token uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  unsubscribed_at timestamptz
);

CREATE UNIQUE INDEX IF NOT EXISTS subscribers_email_key ON subscribers (lower(email));
CREATE UNIQUE INDEX IF NOT EXISTS subscribers_token_key ON subscribers (unsubscribe_token);

ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admins_read_subscribers" ON subscribers;
CREATE POLICY "admins_read_subscribers" ON subscribers FOR SELECT TO authenticated USING (is_admin());

CREATE OR REPLACE FUNCTION subscribe_to_list(
  p_email text,
  p_name text DEFAULT NULL,
  p_phone text DEFAULT NULL,
  p_sms_consent boolean DEFAULT false,
  p_source text DEFAULT 'footer'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(p_email));
BEGIN
  IF v_email IS NULL OR length(v_email) > 254 OR v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'Please enter a valid email address.';
  END IF;

  INSERT INTO subscribers (email, name, phone, sms_consent, source)
  VALUES (
    v_email,
    nullif(left(trim(coalesce(p_name, '')), 120), ''),
    nullif(left(trim(coalesce(p_phone, '')), 30), ''),
    coalesce(p_sms_consent, false),
    left(coalesce(p_source, 'footer'), 40)
  )
  ON CONFLICT ((lower(email))) DO UPDATE SET
    status = 'subscribed',
    unsubscribed_at = NULL,
    name = coalesce(EXCLUDED.name, subscribers.name),
    phone = coalesce(EXCLUDED.phone, subscribers.phone),
    sms_consent = subscribers.sms_consent OR EXCLUDED.sms_consent;
END;
$$;

CREATE OR REPLACE FUNCTION unsubscribe_from_list(p_token uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE subscribers
     SET status = 'unsubscribed', unsubscribed_at = now(), sms_consent = false
   WHERE unsubscribe_token = p_token;
  RETURN FOUND;
END;
$$;

REVOKE ALL ON FUNCTION subscribe_to_list(text, text, text, boolean, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION unsubscribe_from_list(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION subscribe_to_list(text, text, text, boolean, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION unsubscribe_from_list(uuid) TO anon, authenticated;
