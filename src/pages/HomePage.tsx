import { ContactCta } from '@/components/home/ContactCta';
import { FeaturedProducts } from '@/components/home/FeaturedProducts';
import { GlobalCoverage } from '@/components/home/GlobalCoverage';
import { HeroSection } from '@/components/home/HeroSection';
import { NairobiHub } from '@/components/home/NairobiHub';
import { ServicesPreview } from '@/components/home/ServicesPreview';
import { usePageMeta } from '@/hooks/usePageMeta';

export function HomePage() {
  usePageMeta({
    description:
      'Global sourcing, logistics, travel and immigration support, and quality goods. Nairobi Hub: Lotus Plaza, Westlands. HQ: Guangzhou, China.',
  });
  return (
    <div>
      <HeroSection />
      <NairobiHub />
      <GlobalCoverage />
      <FeaturedProducts />
      <ServicesPreview />
      <ContactCta />
    </div>
  );
}
