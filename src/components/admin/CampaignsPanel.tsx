import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { TextField } from '@/components/ui/TextField';
import { describeResult, sendMessage } from '@/lib/messaging';
import { supabase } from '@/lib/supabase';

export function CampaignsPanel() {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState(true);
  const [sms, setSms] = useState(true);
  const [testPhone, setTestPhone] = useState('');
  const [counts, setCounts] = useState<{ email: number; sms: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      const base = () => supabase.from('subscribers').select('id', { count: 'exact', head: true }).eq('status', 'subscribed');
      const [all, withSms] = await Promise.all([base(), base().eq('sms_consent', true).not('phone', 'is', null)]);
      setCounts({ email: all.count ?? 0, sms: withSms.count ?? 0 });
    };
    load().catch(() => undefined);
  }, []);

  const channels = [...(email ? (['email'] as const) : []), ...(sms ? (['sms'] as const) : [])];
  const ready = message.trim().length > 0 && channels.length > 0;

  const run = async (mode: 'test' | 'bulk') => {
    setBusy(true);
    setError('');
    setStatus('');
    try {
      const result = await sendMessage({ mode, message: message.trim(), subject: subject.trim(), channels, test_phone: testPhone.trim() });
      setStatus(describeResult(result));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not send.');
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5 rounded-3xl border border-ink-100 bg-white p-6">
      <h2 className="text-xl font-semibold text-ink-900">Send to the mailing list</h2>
      <p className="text-sm text-ink-600">
        {counts ? `${counts.email} email subscribers, ${counts.sms} with SMS consent.` : 'Loading subscriber counts...'}
      </p>
      <div className="flex gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={email} onChange={(e) => setEmail(e.target.checked)} /> Email
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={sms} onChange={(e) => setSms(e.target.checked)} /> SMS
        </label>
      </div>
      <TextField id="cp-subject" label="Email subject" value={subject} onChange={setSubject} maxLength={150} />
      <TextField
        id="cp-message"
        label="Message"
        value={message}
        onChange={setMessage}
        rows={5}
        maxLength={1000}
        hint={`${message.length} characters. SMS costs more past 160. Emails get an unsubscribe link automatically.`}
      />
      <TextField id="cp-test" label="Your phone for the SMS test" value={testPhone} onChange={setTestPhone} type="tel" hint="e.g. 0712345678" />

      {error && <p role="alert" className="rounded-2xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700">{error}</p>}
      {busy && <p className="text-sm font-medium text-ink-700">Sending...</p>}
      {status && <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">Result: {status}</p>}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!ready || busy}
          onClick={() => run('test')}
          className="rounded-full border border-ink-300 px-6 py-2.5 text-sm font-semibold text-ink-900 disabled:opacity-50"
        >
          Send test to me
        </button>
        {confirming ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => run('bulk')}
            className="inline-flex items-center gap-2 rounded-full bg-crimson-700 px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Yes, send to everyone now
          </button>
        ) : (
          <button
            type="button"
            disabled={!ready || busy}
            onClick={() => setConfirming(true)}
            className="rounded-full bg-ink-900 px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            Send to everyone
          </button>
        )}
      </div>
    </div>
  );
}
