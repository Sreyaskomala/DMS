import type { Metadata } from 'next';
import { StoreClient } from './_components/store-client';
import { ALL_STORE_PRODUCTS, SITE_URL } from '@/lib/store-catalog';
import { getPublicCatalogProducts } from '@/lib/inventory-store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shop CGMs, Insulins & Diabetes Medicines Online India',
  description:
    'Buy FreeStyle Libre 2 Plus (₹4,300), Sinocare iCan i6 (₹3,650), Linx CGM (₹3,200), FreeStyle Libre 14-Day (₹3,000), Lantus, NovoRapid, Rybelsus, Jardiance, pen needles & insulin coolers with 4–5 day Pan-India delivery.',
  keywords: [
    'buy CGM sensor India',
    'FreeStyle Libre 2 Plus price ₹4300',
    'Sinocare iCan i6 India',
    'Linx Vitatok CGM India',
    'buy insulin online Hyderabad Telangana Andhra Pradesh',
    'Type 1 diabetes store India',
    'Type 2 diabetes medicine store India',
  ],
  alternates: { canonical: `${SITE_URL}/marketplace` },
};

const STORE_LIST_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Store', item: `${SITE_URL}/marketplace` },
      ],
    },
    {
      '@type': 'ItemList',
      name: 'Insulin Inside — CGM & Diabetes Care Catalog',
      itemListElement: ALL_STORE_PRODUCTS.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${SITE_URL}/products/${p.id}`,
        name: p.name,
      })),
    },
  ],
};

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const [params, liveProducts] = await Promise.all([
    searchParams,
    getPublicCatalogProducts(),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STORE_LIST_SCHEMA) }}
      />
      <StoreClient
        initialCategory={params.category || 'All'}
        initialQuery={params.q || ''}
        products={liveProducts}
      />
    </>
  );
}
