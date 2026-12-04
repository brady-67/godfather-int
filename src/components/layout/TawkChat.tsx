import { useEffect } from 'react';

// Live chat by Tawk.to. Your team replies from the Tawk.to dashboard or phone app.
// The IDs come from Tawk.to > Administration > Channels > Chat Widget (the embed code URL:
// https://embed.tawk.to/<PROPERTY_ID>/<WIDGET_ID>). Set them in Vercel as environment variables.
const PROPERTY_ID = import.meta.env.VITE_TAWK_PROPERTY_ID as string | undefined;
const WIDGET_ID = import.meta.env.VITE_TAWK_WIDGET_ID as string | undefined;

export function TawkChat() {
  useEffect(() => {
    // Nothing is loaded until both IDs are set, so the site is safe without them
    if (!PROPERTY_ID || !WIDGET_ID) return;
    if (document.getElementById('tawk-script')) return;

    const load = () => {
      const script = document.createElement('script');
      script.id = 'tawk-script';
      script.async = true;
      script.src = `https://embed.tawk.to/${PROPERTY_ID}/${WIDGET_ID}`;
      script.charset = 'UTF-8';
      script.setAttribute('crossorigin', '*');
      document.body.appendChild(script);
    };

    // Wait until the page is idle so the chat never slows down the first load
    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(load, { timeout: 4000 });
      return () => window.cancelIdleCallback(handle);
    }
    const timer = window.setTimeout(load, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
