'use client';

import Link from 'next/link';
import { Truck, Snowflake, ShieldCheck } from 'lucide-react';
import type { StoreProduct } from '@/lib/store-catalog';
import { StorefrontCatalog } from '@/components/storefront-catalog';

export function StoreClient({
  initialCategory = 'All',
  initialQuery = '',
  products,
}: {
  initialCategory?: string;
  initialQuery?: string;
  products?: StoreProduct[];
}) {
  return (
    <div className="min-h-screen pt-8 pb-20">
      <div className="container mx-auto px-4 sm:px-6 space-y-8">
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-sky-100 pb-6">
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
              Shop Diabetes Store
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              Add CGMs, insulins, oral medicines, or cooling gear to your cart and pay online or on
              delivery. All taxes &amp; 4–5 working day India shipping included.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5 bg-white border border-sky-100 px-3 py-1.5 rounded-full">
              <Truck className="w-3.5 h-3.5 text-sky-600" /> 4–5 Days Pan-India
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white border border-sky-100 px-3 py-1.5 rounded-full">
              <Snowflake className="w-3.5 h-3.5 text-sky-600" /> 2°C–8°C Cold-Chain
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white border border-sky-100 px-3 py-1.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500" /> Direct Dispatch
            </span>
          </div>
        </header>

        <StorefrontCatalog
          initialCategory={initialCategory}
          initialQuery={initialQuery}
          products={products}
        />

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-sky-100 text-xs font-semibold">
          <span className="text-slate-500">Need condition-specific picks?</span>
          <div className="flex items-center gap-4">
            <Link href="/diabetes/type-1" className="text-sky-700 hover:text-amber-600">
              Type 1 Diabetes (TD1) Store →
            </Link>
            <Link href="/diabetes/type-2" className="text-sky-700 hover:text-amber-600">
              Type 2 Diabetes Store →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
