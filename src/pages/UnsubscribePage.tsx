import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { usePageMeta } from '@/hooks/usePageMeta';

export function UnsubscribePage() {
  usePageMeta({ title: 'Unsubscribe', description: 'Unsubscribe from our mailing list.', noindex: true });
  const { token } = useParams();
  const [state, setState] = useState<'idle' | 'working' | 'done' | 'error'>('idle');

  const handleUnsubscribe = async () => {
    setState('working');
    const { data, error } = await supabase.rpc('unsubscribe_from_list', { p_token: token });
    setState(error || data === false ? 'error' : 'done');
  };

  return (
    <section className="flex min-h-[calc(100vh-5rem)] items-center bg-ink-50 px-5 py-20 sm:px-8">
      <div className="mx-auto w-full max-w-md rounded-[2rem] border border-gold-100 bg-white p-8 text-center shadow-gold sm:p-10">
        {state === 'done' ? (
          <>
            <h1 className="text-3xl font-semibold text-ink-900">You are unsubscribed</h1>
            <p className="mt-3 text-ink-600">You will no longer receive our emails or SMS offers.</p>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-semibold text-ink-900">Unsubscribe</h1>
            <p className="mt-3 text-ink-600">Stop receiving offers and updates from {`Godfather International`}?</p>
            <button
              type="button"
              onClick={handleUnsubscribe}
              disabled={state === 'working'}
              className="mt-6 w-full rounded-full bg-ink-900 px-6 py-3.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {state === 'working' ? 'Working...' : 'Yes, unsubscribe me'}
            </button>
            {state === 'error' && (
              <p role="alert" className="mt-4 text-sm text-crimson-700">
                That link is not valid. Please contact us if you need help.
              </p>
            )}
          </>
        )}
        <Link to="/" className="mt-8 inline-block text-sm font-semibold text-gold-700 hover:text-gold-600">
          Back to the website
        </Link>
      </div>
    </section>
  );
}
