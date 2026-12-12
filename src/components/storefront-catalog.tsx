'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  ALL_STORE_PRODUCTS,
  type StoreCategory,
  type DiabetesTarget,
  type StoreProduct,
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
];

type SortOrder = 'featured' | 'price-asc' | 'price-desc';

export function StorefrontCatalog({
  initialCategory = 'All',
  initialQuery = '',
  products: propProducts,
}: {
  initialCategory?: string;
  initialQuery?: string;
  products?: StoreProduct[];
}) {
  const sourceProducts = propProducts ?? ALL_STORE_PRODUCTS;

  const validCat = CATEGORIES.includes(initialCategory as StoreCategory)
    ? (initialCategory as 'All' | StoreCategory)
    : 'All';

  const [selectedCategory, setSelectedCategory] = useState<'All' | StoreCategory>(validCat);
  const [selectedTarget, setSelectedTarget] = useState<'All' | DiabetesTarget>('All');
  const [sortBy, setSortBy] = useState<SortOrder>('featured');
  const [query, setQuery] = useState(initialQuery);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = sourceProducts.filter((p) => {
      if (p.listed === false) return false;
      const catOk = selectedCategory === 'All' || p.category === selectedCategory;
      const targetOk =
        selectedTarget === 'All' ||
        p.target === selectedTarget ||
        p.target === 'Both T1D & T2D';
      const queryOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.composition.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.seoKeywords.some((k) => k.toLowerCase().includes(q));
      return catOk && targetOk && queryOk;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [sourceProducts, query, selectedCategory, selectedTarget, sortBy]);

  const categoryCounts = useMemo(() => {
    const visible = sourceProducts.filter((p) => p.listed !== false);
    const counts: Record<string, number> = { All: visible.length };
    for (const cat of CATEGORIES.slice(1)) {
      counts[cat] = visible.filter((p) => p.category === cat).length;
    }
    return counts;
  }, [sourceProducts]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-sky-100 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-sky-600 absolute left-3.5 top-3 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search CGM, Libre 2 Plus, salt, Lantus, Rybelsus..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
            />
          </div>

          <div className="lg:col-span-5 flex flex-wrap gap-2">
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
                {target === 'All' ? 'All Types' : target}
              </button>
            ))}
          </div>

          <div className="lg:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOrder)}
              aria-label="Sort products"
              className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-sky-500"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-3 border-t border-sky-100">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-slate-600 border-sky-200 hover:border-sky-400'
              }`}
            >
              {cat} ({categoryCounts[cat] ?? 0})
            </button>
          ))}
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-sky-100 rounded-2xl p-12 text-center space-y-3">
          <p className="text-base font-bold text-slate-900">No products match &ldquo;{query}&rdquo;</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSelectedTarget('All');
              setQuery('');
            }}
            className="text-xs font-semibold text-white bg-sky-600 px-5 py-2.5 rounded-full cursor-pointer"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
