import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { TextField } from '@/components/ui/TextField';
import { supabase } from '@/lib/supabase';
import { usePageMeta } from '@/hooks/usePageMeta';

type Stage = 'checking' | 'ready' | 'invalid' | 'done';

export function ResetPasswordPage() {
  usePageMeta({ title: 'Choose a New Password', description: 'Choose a new password.', noindex: true });
  const [stage, setStage] = useState<Stage>('checking');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    // The link in the email signs the person in briefly so they can set a new password
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (active && (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session))) setStage('ready');
    });
    void supabase.auth.getSession().then(({ data: current }) => {
      if (active && current.session) setStage('ready');
    });
    const timer = window.setTimeout(() => {
      if (active) setStage((current) => (current === 'checking' ? 'invalid' : current));
    }, 4000);

    return () => {
      active = false;
      window.clearTimeout(timer);
      data.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Use at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setSubmitting(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setSubmitting(false);
    if (updateError) {
      setError(updateError.message || 'We could not change the password. Please try again.');
      return;
    }
    setStage('done');
  };

  return (
    <section className="relative flex min-h-[calc(100vh-5rem)] items-center overflow-hidden bg-ink-50 px-5 py-20 sm:px-8">
      <div className="relative mx-auto w-full max-w-md">
        <div className="rounded-[2rem] border border-gold-100 bg-white p-8 shadow-gold sm:p-10">
          {stage === 'checking' && <p className="text-center text-ink-500">Checking your link...</p>}

          {stage === 'invalid' && (
            <div className="text-center" role="alert">
              <h1 className="text-3xl font-semibold leading-tight text-ink-900">This link has expired</h1>
              <p className="mt-3 text-ink-600">Reset links work once and expire after a short time. Request a new one and try again.</p>
              <Link to="/forgot-password" className="mt-8 inline-block rounded-full bg-ink-900 px-6 py-3 text-sm font-semibold text-white">
                Request a new link
              </Link>
            </div>
          )}

          {stage === 'done' && (
            <div className="text-center" role="status">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h1 className="mt-4 text-3xl font-semibold leading-tight text-ink-900">Password changed</h1>
              <p className="mt-3 text-ink-600">You can now use your new password.</p>
              <Link to="/account" className="mt-8 inline-block rounded-full bg-ink-900 px-6 py-3 text-sm font-semibold text-white">
                Go to my account
              </Link>
            </div>
          )}

          {stage === 'ready' && (
            <>
              <p className="eyebrow">Account</p>
              <h1 className="mt-4 text-4xl font-semibold leading-tight text-ink-900">Choose a new password</h1>
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <TextField
                  id="reset-password"
                  label="New password"
                  type="password"
                  value={password}
                  onChange={setPassword}
                  autoComplete="new-password"
                  required
                  hint="At least 8 characters."
                />
                <TextField
                  id="reset-confirm"
                  label="Repeat the new password"
                  type="password"
                  value={confirm}
                  onChange={setConfirm}
                  autoComplete="new-password"
                  required
                />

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
                  <span className="relative z-10">{submitting ? 'Saving...' : 'Save new password'}</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
