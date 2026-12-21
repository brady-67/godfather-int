// Approximate USD -> KES rate used for display only. Update it here, or set
// VITE_USD_KES_RATE in your Vercel environment variables, without touching code.
export const USD_TO_KES = Number(import.meta.env.VITE_USD_KES_RATE) || 129;

export function formatPrice(cents: number, currency = 'USD', showCode = true): string {
  const formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100);
  return showCode && currency === 'USD' ? `${formatted} USD` : formatted;
}

/** KES amount for a USD price in cents, rounded to the nearest `step` shillings. e.g. "KES 12,400" */
export function formatKes(cents: number, step = 10): string {
  const kes = Math.round(((cents / 100) * USD_TO_KES) / step) * step;
  return `KES ${kes.toLocaleString('en-US')}`;
}

/** Shilling-only display, e.g. "KSh 19,920". Prices are stored in USD cents and converted at USD_TO_KES. */
export function formatKsh(cents: number, step = 10): string {
  return formatKes(cents, step).replace('KES', 'KSh');
}

/** "$96.00 / KES 12,400" */
export function formatPriceDual(cents: number): string {
  return `${formatPrice(cents, 'USD', false)} / ${formatKes(cents)}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
