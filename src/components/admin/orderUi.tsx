import { useEffect, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { formatDate } from '@/lib/format';
import { getStageLabel, isFinishedStatus } from '@/lib/types';

export function trackingLink(code: string): string {
  return `${window.location.origin}/track/${code}`;
}

/** Turns a Kenyan or international phone number into digits for a wa.me link. */
export function whatsappHref(phone: string, message: string): string {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = `254${digits.slice(1)}`;
  else if (digits.length === 9 && (digits.startsWith('7') || digits.startsWith('1'))) digits = `254${digits}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Date-only values ("2026-12-20") are shown without shifting across time zones. */
export function formatDay(day: string): string {
  return formatDate(`${day}T12:00:00`);
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="block text-sm font-medium text-ink-700">{label}</span>
      {children}
      {hint && <span className="block text-xs text-ink-400">{hint}</span>}
    </label>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      window.prompt('Copy this:', text);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-2 text-xs font-semibold text-ink-700 transition hover:border-gold-400 hover:text-ink-900"
    >
      {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
      {copied ? 'Copied' : label}
    </button>
  );
}

export function StageBadge({ serviceType, status }: { serviceType: string; status: string }) {
  const done = isFinishedStatus(status);
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
        done ? 'bg-emerald-50 text-emerald-700' : 'bg-gold-50 text-gold-800'
      }`}
    >
      {getStageLabel(serviceType, status)}
    </span>
  );
}
