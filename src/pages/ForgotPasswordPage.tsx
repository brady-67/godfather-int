import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { TextField } from '@/components/ui/TextField';
import { supabase } from '@/lib/supabase';
import { usePageMeta } from '@/hooks/usePageMeta';

export function ForgotPasswordPage() {
  usePageMeta({ title: 'Reset Password', description: 'Reset your password.', noindex: true });
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setSubmitting(false);
    if (resetError) {
      setError(resetError.message || 'We could not send the email. Please try again.');
      return;
    }
    setSent(true);
  };

  return (
    <section className="relative flex min-h-[calc(100vh-5rem)] items-center overflow-hidden bg-ink-50 px-5 py-20 sm:px-8">
      <div className="relative mx-auto w-full max-w-md">
        <div className="rounded-[2rem] border border-gold-100 bg-white p-8 shadow-gold sm:p-10">
          {sent ? (
            <div className="text-center" role="status">
              <MailCheck className="mx-auto h-12 w-12 text-gold-700" />
              <h1 className="mt-4 text-3xl font-semibold leading-tight text-ink-900">Check your email</h1>
              <p className="mt-3 text-ink-600">
                If an account exists for <span className="font-medium text-ink-900">{email.trim()}</span>, we have sent a link to
                reset the password. It can take a few minutes, so check your spam folder too.
              </p>
              <Link to="/login" className="mt-8 inline-block text-sm font-semibold text-gold-700 hover:text-gold-600">
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <p className="eyebrow">Account</p>
              <h1 className="mt-4 text-4xl font-semibold leading-tight text-ink-900">Reset your password</h1>
              <p className="mt-3 text-ink-500">Enter your email and we will send you a link to choose a new password.</p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <TextField id="forgot-email" label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" required />

                {error && (
                  <p role="alert" className="rounded-2xl border border-crimson-50 bg-crimson-50 px-4 py-3 text-sm text-crimson-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="liquid-fill flex w-full items-center justify-center rounded-full bg-ink-900 px-6 py-3.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  <span className="relative z-10">{submitting ? 'Sending...' : 'Send reset link'}</span>
                </button>
              </form>

              <p className="mt-8 text-center text-sm text-ink-500">
                Remembered it?{' '}
                <Link to="/login" className="font-semibold text-gold-700 hover:text-gold-600">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
