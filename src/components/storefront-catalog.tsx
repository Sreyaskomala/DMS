'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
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

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/[\s\-_]+/g, '');
}

export function StorefrontCatalog({
  initialCategory = 'All',
  initialQuery = '',
  products: propProducts,
}: {
  initialCategory?: string;
  initialQuery?: string;
  products?: StoreProduct[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchId = useId();
  const sortId = useId();

  const sourceProducts = propProducts ?? ALL_STORE_PRODUCTS;

  const urlCatParam = searchParams.get('category') || initialCategory;
  const urlQueryParam = searchParams.get('q') ?? initialQuery;

  const resolvedUrlCat = CATEGORIES.includes(urlCatParam as StoreCategory)
    ? (urlCatParam as 'All' | StoreCategory)
    : 'All';

  const [selectedCategory, setSelectedCategory] = useState<'All' | StoreCategory>(resolvedUrlCat);
  const [selectedTarget, setSelectedTarget] = useState<'All' | DiabetesTarget>('All');
  const [sortBy, setSortBy] = useState<SortOrder>('featured');
  const [query, setQuery] = useState(urlQueryParam);

  // Keep state strictly synchronized when URL changes via Header links/search or Back/Forward (F01)
  useEffect(() => {
    setSelectedCategory(resolvedUrlCat);
  }, [resolvedUrlCat]);

  useEffect(() => {
    setQuery(urlQueryParam);
  }, [urlQueryParam]);

  const updateMarketplaceUrl = (nextCat: 'All' | StoreCategory, nextQ: string) => {
    if (pathname !== '/marketplace') return;
    const params = new URLSearchParams();
    if (nextCat !== 'All') params.set('category', nextCat);
    if (nextQ.trim()) params.set('q', nextQ.trim());
    const qs = params.toString();
    router.replace(qs ? `/marketplace?${qs}` : '/marketplace', { scroll: false });
  };

  const handleSelectCategory = (cat: 'All' | StoreCategory) => {
    setSelectedCategory(cat);
    updateMarketplaceUrl(cat, query);
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSelectedTarget('All');
    setQuery('');
    updateMarketplaceUrl('All', '');
  };

  const filteredProducts = useMemo(() => {
    const rawQ = query.trim().toLowerCase();
    const compactQ = normalizeToken(query);
    const list = sourceProducts.filter((p) => {
      if (p.listed === false) return false;
      const catOk = selectedCategory === 'All' || p.category === selectedCategory;
      const targetOk =
        selectedTarget === 'All' ||
        p.target === selectedTarget ||
        p.target === 'Both T1D & T2D';

      if (!catOk || !targetOk) return false;
      if (!rawQ) return true;

      const haystack = [
        p.name,
        p.brand,
        p.composition,
        p.category,
        p.tagline,
        ...p.seoKeywords,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(rawQ) || normalizeToken(haystack).includes(compactQ);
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-5 relative">
            <label htmlFor={searchId} className="block text-[11px] font-bold text-slate-600 mb-1">
              Search Medicines &amp; CGMs
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-sky-600 absolute left-3.5 top-3 pointer-events-none" />
              <input
                id={searchId}
                type="text"
                value={query}
                onChange={(e) => {
                  const next = e.target.value;
                  setQuery(next);
                  updateMarketplaceUrl(selectedCategory, next);
                }}
                placeholder="Search Libre 2 Plus, salt, Lantus, Rybelsus..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-wrap gap-2">
            {TARGETS.map((target) => (
              <button
                key={target}
                type="button"
                onClick={() => setSelectedTarget(target)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                  selectedTarget === target
                    ? 'bg-amber-400 text-slate-950 border-amber-500 font-bold'
                    : 'bg-sky-50/70 text-slate-700 border-sky-200 hover:border-amber-400'
                }`}
              >
                {target === 'All' ? 'All Types' : target.replace('T1D / TD1', 'T1D')}
              </button>
            ))}
          </div>

          <div className="lg:col-span-2">
            <label htmlFor={sortId} className="block text-[11px] font-bold text-slate-600 mb-1">
              Sort By
            </label>
            <select
              id={sortId}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOrder)}
              className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-sky-500"
            >
              <option value="featured">Featured</option>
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
              onClick={() => handleSelectCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-sky-700 text-white border-sky-700'
                  : 'bg-white text-slate-700 border-sky-200 hover:border-sky-400'
              }`}
            >
              {cat} ({categoryCounts[cat] ?? 0})
            </button>
          ))}
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-sky-100 rounded-2xl p-10 text-center space-y-3">
          <p className="text-base font-bold text-slate-900">
            {query.trim()
              ? `No products match "${query.trim()}" with current filters.`
              : `No products match ${selectedTarget} + ${selectedCategory}.`}
          </p>
          <p className="text-xs text-slate-500">
            Clear active search or category filters to view all {categoryCounts.All} items in stock.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-bold text-white bg-sky-700 hover:bg-sky-800 px-5 py-2.5 rounded-full cursor-pointer"
          >
            Reset All Filters ({categoryCounts.All} Products)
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
