import type { Metadata } from 'next';
import { getPublicCatalogProducts } from '@/lib/inventory-store';
import { WishlistView } from '@/components/wishlist-view';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Saved Wishlist',
  robots: { index: false, follow: false },
};

export default async function WishlistPage() {
  const products = await getPublicCatalogProducts();
  return <WishlistView products={products} />;
}
