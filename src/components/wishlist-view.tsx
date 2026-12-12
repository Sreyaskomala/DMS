'use client';

import Link from 'next/link';
import { Heart, ArrowRight } from 'lucide-react';
import type { StoreProduct } from '@/lib/store-catalog';
import { useCart } from '@/context/CartContext';
import { ProductCard } from '@/components/product-card';

export function WishlistView({ products }: { products: StoreProduct[] }) {
  const { wishlistIds } = useCart();
  const saved = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="container mx-auto px-4 sm:px-6 py-10 max-w-6xl space-y-8 min-h-[70vh]">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-100 pb-5">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-slate-900 flex items-center gap-2.5">
            <Heart className="w-7 h-7 text-rose-500" fill="currentColor" /> Saved Wishlist ({saved.length})
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Quickly move your favorite CGMs, insulins, and supplies to cart.
          </p>
        </div>
        <Link href="/marketplace" className="text-xs font-bold text-sky-700 hover:text-amber-600">
          Explore Full Store →
        </Link>
      </header>

      {saved.length === 0 ? (
        <div className="bg-white border border-sky-100 rounded-3xl p-12 text-center space-y-3">
          <Heart className="w-10 h-10 text-sky-200 mx-auto" />
          <h2 className="font-display font-bold text-lg text-slate-900">Your wishlist is empty</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Tap the heart icon on any CGM sensor, insulin pen, or tablet strip to save it here.
          </p>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white px-6 py-3 rounded-full text-xs font-bold"
          >
            Browse Diabetes Store <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
