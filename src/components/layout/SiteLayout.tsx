import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { PageLoader } from '@/components/ui/PageLoader';
import { TawkChat } from '@/components/layout/TawkChat';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';

export function SiteLayout() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      // Let the page render first, then jump to the section (e.g. /services#supply-chain)
      const id = decodeURIComponent(location.hash.slice(1));
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname, location.hash]);

  return (
    <div className="flex min-h-screen flex-col bg-ink-50">
      <SiteHeader />
      <main className="flex-1 pt-20">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <SiteFooter />
      <CartDrawer />
      <WhatsAppButton />
      <TawkChat />
    </div>
  );
}
