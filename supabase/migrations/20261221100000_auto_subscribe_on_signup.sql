/*
  # Auto-add new customers to the mailing list

  When someone creates an account and ticks "send me offers", their email is added to
  `subscribers` as soon as the account is confirmed. People who already unsubscribed are left alone.
  Safe to run more than once.
*/

CREATE OR REPLACE FUNCTION handle_signup_subscription()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO subscribers (email, name, source)
  VALUES (
    lower(trim(NEW.email)),
    nullif(left(trim(coalesce(NEW.raw_user_meta_data->>'full_name', '')), 120), ''),
    'signup'
  )
  ON CONFLICT ((lower(email))) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_signup_subscribe ON auth.users;
CREATE TRIGGER on_signup_subscribe
  AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW
  WHEN (NEW.email_confirmed_at IS NOT NULL AND NEW.raw_user_meta_data->>'marketing_opt_in' = 'true')
  EXECUTE FUNCTION handle_signup_subscription();
