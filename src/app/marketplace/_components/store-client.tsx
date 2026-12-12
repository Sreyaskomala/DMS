'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, ShieldCheck, Truck, Snowflake } from 'lucide-react';
import {
  ALL_STORE_PRODUCTS,
  type StoreCategory,
  type DiabetesTarget,
} from '@/lib/store-catalog';
import { ProductCard } from '@/components/product-card';

const CATEGORIES: ('All' | StoreCategory)[] = [
  'All',
  'CGM Sensors',
  'Insulins',
  'Oral Diabetes Care',
  'Needles & Test Strips',
  'Insulin Coolers & Hypo Care',
];

const TARGETS: ('All' | DiabetesTarget)[] = [
  'All',
  'Type 1 (T1D / TD1)',
  'Type 2 (T2D)',
  'Both T1D & T2D',
];

export function StoreClient({
  initialCategory = 'All',
  initialQuery = '',
}: {
  initialCategory?: string;
  initialQuery?: string;
}) {
  const validCat = CATEGORIES.includes(initialCategory as StoreCategory)
    ? (initialCategory as 'All' | StoreCategory)
    : 'All';

  const [selectedCategory, setSelectedCategory] = useState<'All' | StoreCategory>(validCat);
  const [selectedTarget, setSelectedTarget] = useState<'All' | DiabetesTarget>('All');
  const [query, setQuery] = useState(initialQuery);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_STORE_PRODUCTS.filter((p) => {
      const catOk = selectedCategory === 'All' || p.category === selectedCategory;
      const targetOk =
        selectedTarget === 'All' ||
        p.target === selectedTarget ||
        (selectedTarget !== 'Both T1D & T2D' && p.target === 'Both T1D & T2D');
      const queryOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.seoKeywords.some((k) => k.toLowerCase().includes(q));
      return catOk && targetOk && queryOk;
    });
  }, [query, selectedCategory, selectedTarget]);

  return (
    <div className="min-h-screen pt-10 pb-24">
      <div className="container mx-auto px-4 sm:px-6 space-y-10">
        {/* Header Banner */}
        <header className="max-w-4xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-white border border-sky-200 px-4 py-1.5 rounded-full text-xs font-semibold text-sky-900 shadow-sm">
            <span>Direct E-Commerce Store · Zero Hidden Fees · Taxes &amp; Delivery Included</span>
          </div>
          <h1
            className="font-display font-extrabold text-slate-900 leading-[1.08]"
            style={{ fontSize: 'clamp(2.1rem, 4vw, 3.35rem)' }}
          >
            Diabetes, Insulin &amp; <span className="text-sky-600">CGM Sensors</span> Store
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
            Order genuine <strong>FreeStyle Libre 2 Plus (₹4,300)</strong>,{' '}
            <strong>Sinocare iCan i6 (₹3,650)</strong>, <strong>Linx CGM (₹3,200)</strong>,{' '}
            <strong>FreeStyle Libre 14-Day (₹3,000)</strong>, cold-chain insulins, Type 1 (TD1) &amp;
            Type 2 medicines, pen needles, and cooling hardware with Pan-India delivery in 4–5 working days.
          </p>

          {/* Trust bar */}
          <div className="flex flex-wrap gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 bg-white border border-sky-100 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 shadow-xs">
              <Truck className="w-3.5 h-3.5 text-sky-600" /> 4–5 Working Days All India (Hyderabad &amp; Vizag Express)
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white border border-sky-100 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 shadow-xs">
              <Snowflake className="w-3.5 h-3.5 text-sky-600" /> 2°C–8°C Cold-Chain Insulin Packaging
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white border border-sky-100 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500" /> 100% Sealed Batches · All Taxes Included
            </span>
          </div>
        </header>

        {/* Search & Filters */}
        <section className="bg-white border border-sky-100 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-6 relative">
              <Search className="w-4 h-4 text-sky-600 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Libre 2 Plus, Sinocare iCan i6, Linx CGM, Lantus, NovoRapid, TD1..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sky-200 bg-sky-50/50 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>

            <div className="lg:col-span-6 flex flex-wrap gap-2">
              {TARGETS.map((target) => (
                <button
                  key={target}
                  type="button"
                  onClick={() => setSelectedTarget(target)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                    selectedTarget === target
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-sky-50/70 text-slate-700 border-sky-100 hover:border-amber-300'
                  }`}
                >
                  {target === 'All' ? 'All Diabetes Types' : target}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-sky-100">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                    : 'bg-white text-slate-600 border-sky-200 hover:border-sky-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Results Count */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm font-semibold text-slate-600">
            Showing <span className="text-slate-900 font-bold">{filteredProducts.length}</span> verified diabetes products
          </p>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link href="/diabetes/type-1" className="text-sky-700 hover:text-amber-600">
              Type 1 (TD1) Care Guide →
            </Link>
            <Link href="/diabetes/type-2" className="text-sky-700 hover:text-amber-600">
              Type 2 Care Guide →
            </Link>
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-sky-100 rounded-3xl p-12 text-center space-y-3">
            <p className="text-base font-bold text-slate-900">No matching diabetes products found.</p>
            <p className="text-sm text-slate-500">
              Try clearing filters or contact our support desk for bulk clinic / hospital supply inquiries.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedTarget('All');
                setQuery('');
              }}
              className="px-5 py-2.5 rounded-full bg-sky-600 text-white text-xs font-semibold cursor-pointer"
            >
              Reset Store Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
