import { useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';

export function SubscribeForm() {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const { error: rpcError } = await supabase.rpc('subscribe_to_list', {
      p_email: email.trim(),
      p_phone: phone.trim() || null,
      p_sms_consent: phone.trim().length > 0,
      p_source: 'footer',
    });
    setSubmitting(false);
    if (rpcError) {
      setError(rpcError.message.includes('valid email') ? 'Please enter a valid email address.' : 'Something went wrong. Please try again.');
      return;
    }
    setDone(true);
  };

  if (done) {
    return (
      <p role="status" className="text-sm font-semibold text-gold-300">
        You are on the list. Thank you!
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email"
          autoComplete="email"
          aria-label="Email address"
          className="w-full flex-1 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm text-white placeholder:text-ink-300 focus:border-gold-300 focus:outline-none"
        />
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone (optional, for SMS)"
          autoComplete="tel"
          aria-label="Phone number (optional)"
          className="w-full flex-1 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm text-white placeholder:text-ink-300 focus:border-gold-300 focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-gold-400 px-6 py-3 text-sm font-semibold text-ink-900 transition hover:bg-gold-300 disabled:opacity-60"
        >
          {submitting ? 'Joining...' : 'Subscribe'}
        </button>
      </div>
      <p className="text-xs text-ink-300">
        Offers and updates from us. Adding a phone number means you agree to receive SMS. Unsubscribe any time.
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
    </form>
  );
}
