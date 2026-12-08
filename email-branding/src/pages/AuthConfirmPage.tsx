import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { usePageMeta } from '@/hooks/usePageMeta';

type OtpType = 'signup' | 'invite' | 'magiclink' | 'recovery' | 'email_change' | 'email';
const VALID_TYPES: OtpType[] = ['signup', 'invite', 'magiclink', 'recovery', 'email_change', 'email'];

// Landing page for the links in our emails (confirm email, reset password).
// The person presses a button, so email security scanners cannot use up the one-time link by accident.
export function AuthConfirmPage() {
  usePageMeta({ title: 'Confirm', description: 'Confirm your email.', noindex: true });
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tokenHash = searchParams.get('token_hash');
  const rawType = searchParams.get('type');
  const type = VALID_TYPES.find((item) => item === rawType);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRecovery = type === 'recovery';
  const valid = Boolean(tokenHash && type);

  const handleConfirm = async () => {
    if (!tokenHash || !type) return;
    setWorking(true);
    setError(null);
    const { error: verifyError } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    setWorking(false);
    if (verifyError) {
      setError('This link has expired or was already used. Please request a new one.');
      return;
    }
    navigate(isRecovery ? '/reset-password' : '/account', { replace: true });
  };

  return (
    <section className="relative flex min-h-[calc(100vh-5rem)] items-center overflow-hidden bg-ink-50 px-5 py-20 sm:px-8">
      <div className="relative mx-auto w-full max-w-md">
        <div className="rounded-[2rem] border border-gold-100 bg-white p-8 text-center shadow-gold sm:p-10">
          {valid ? (
            <>
              <h1 className="text-3xl font-semibold leading-tight text-ink-900">
                {isRecovery ? 'Reset your password' : 'Confirm your email'}
              </h1>
              <p className="mt-3 text-ink-600">
                {isRecovery
                  ? 'Press the button to continue and choose a new password.'
                  : 'Press the button to finish setting up your account.'}
              </p>
              {error && (
                <p role="alert" className="mt-6 rounded-2xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700">
                  {error}
                </p>
              )}
              <button
                type="button"
                onClick={handleConfirm}
                disabled={working}
                className="liquid-fill mt-8 flex w-full items-center justify-center rounded-full bg-ink-900 px-6 py-3.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                <span className="relative z-10">{working ? 'Please wait...' : isRecovery ? 'Continue' : 'Confirm my email'}</span>
              </button>
              {error && (
                <Link to={isRecovery ? '/forgot-password' : '/login'} className="mt-6 inline-block text-sm font-semibold text-gold-700">
                  {isRecovery ? 'Request a new link' : 'Go to sign in'}
                </Link>
              )}
            </>
          ) : (
            <>
              <h1 className="text-3xl font-semibold leading-tight text-ink-900">This link is not valid</h1>
              <p className="mt-3 text-ink-600">Open the link from your email again, or request a new one.</p>
              <Link to="/login" className="mt-8 inline-block rounded-full bg-ink-900 px-6 py-3 text-sm font-semibold text-white">
                Go to sign in
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
