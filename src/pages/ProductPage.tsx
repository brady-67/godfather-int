import { useMemo } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Breadcrumbs, RelatedRow } from '@/components/shop/ProductPageParts';
import { PurchasePanel } from '@/components/shop/PurchasePanel';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useProducts } from '@/hooks/useProducts';
import { buildListings, orderListings } from '@/lib/listings';
import { modelSlug } from '@/lib/variants';

/** Page for a plain product (tea, fabric, tools and so on). Phones and laptops with variants use ModelPage. */
export function ProductPage() {
  const { slug } = useParams();
  const { products, loading } = useProducts();
  const product = products.find((p) => p.slug === slug) ?? null;

  usePageMeta({
    title: product?.name ?? 'Shop',
    description: product ? product.description.slice(0, 155) : 'Browse our shop.',
  });

  const related = useMemo(() => {
    if (!product) return [];
    const others = buildListings(products).filter((l) => !(l.kind === 'product' && l.product.id === product.id));
    const sameCategory = orderListings(others.filter((l) => l.category === product.category), 'featured', false);
    return sameCategory.slice(0, 4);
  }, [products, product]);

  if (loading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-8 lg:grid-cols-2">
        <div className="skeleton aspect-square rounded-2xl" />
        <div className="space-y-4">
          <div className="skeleton h-8 w-2/3 rounded-full" />
          <div className="skeleton h-12 w-1/3 rounded-full" />
          <div className="skeleton h-40 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <p className="text-2xl font-semibold text-ink-900">We could not find that product</p>
        <p className="mt-2 text-ink-500">It may have sold out and been removed from the shop.</p>
        <Link to="/shop" className="mt-6 inline-block rounded-lg bg-ink-900 px-6 py-2.5 text-sm font-semibold text-white">
          Back to the shop
        </Link>
      </div>
    );
  }

  // Variant products (phones and so on) live on their model page.
  if (product.model && product.model.trim()) return <Navigate to={`/shop/m/${modelSlug(product.model)}`} replace />;

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-8 lg:pb-20">
        <Breadcrumbs
          trail={[
            { label: 'Shop', to: '/shop' },
            { label: product.category, to: `/shop?cat=${encodeURIComponent(product.category)}` },
            { label: product.name },
          ]}
        />

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="relative rounded-2xl bg-ink-50/70 p-6 sm:p-10">
              <img src={product.image_url} alt={product.name} className="mx-auto aspect-square w-full max-w-[520px] object-contain" />
              {product.badge && (
                <span className="absolute left-4 top-4 rounded-md bg-ink-900 px-2.5 py-1 text-xs font-semibold text-white">{product.badge}</span>
              )}
            </div>
          </div>

          <PurchasePanel product={product} title={product.name} summary={product.category} />
        </div>

        {product.description && (
          <section className="mt-12 border-t border-ink-100 pt-10">
            <h2 className="font-sans !text-xl font-semibold text-ink-900">About this product</h2>
            <p className="mt-3 max-w-prose leading-relaxed text-ink-600">{product.description}</p>
          </section>
        )}

        <RelatedRow title={`More from ${product.category}`} listings={related} />
      </div>
    </div>
  );
}
