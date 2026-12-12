'use client';

import Link from 'next/link';
import { ShoppingBag, CheckCircle2, Snowflake, FileText, ChevronRight } from 'lucide-react';
import type { StoreProduct } from '@/lib/store-catalog';
import { useCart } from '@/context/CartContext';

export function ProductCard({ product }: { product: StoreProduct }) {
  const { addItem } = useCart();
  const savings = product.mrp - product.price;
  const savingsPct = Math.max(0, Math.round((savings / product.mrp) * 100));

  return (
    <article className="bg-white border border-sky-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
      <div>
        {/* Top Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-100 px-3 py-1 rounded-full">
            {product.brand}
          </span>
          {product.badge ? (
            <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
              {product.badge}
            </span>
          ) : (
            <span className="text-[11px] font-medium text-slate-500 bg-slate-50 border border-slate-200 px-2.5 py-0.5 rounded-full">
              {product.target}
            </span>
          )}
        </div>

        {/* Title & Subtitle */}
        <Link href={`/products/${product.id}`} className="block group">
          <h3 className="font-display font-bold text-slate-900 text-lg leading-snug hover:text-sky-700 mb-1.5">
            {product.name}
          </h3>
        </Link>
        <p className="text-xs font-medium text-sky-700 mb-2">{product.unitLabel}</p>
        <p className="text-sm text-slate-600 leading-relaxed mb-4">{product.tagline}</p>

        {/* Compliance / Cold Chain tags */}
        {(product.coldChain || product.prescriptionRequired) && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {product.coldChain && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-md">
                <Snowflake className="w-3 h-3 text-sky-600" /> 2°C–8°C Cold-Chain
              </span>
            )}
            {product.prescriptionRequired && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-md">
                <FileText className="w-3 h-3 text-amber-600" /> Rx Verified
              </span>
            )}
          </div>
        )}

        {/* Highlights */}
        <ul className="space-y-1.5 mb-5">
          {product.highlights.slice(0, 3).map((item) => (
            <li key={item} className="flex items-start gap-2 text-xs text-slate-700">
              <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Pricing & CTA */}
      <div className="pt-4 border-t border-sky-100 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display font-extrabold text-2xl text-slate-900">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {savings > 0 && (
                <span className="text-xs text-slate-400 line-through font-mono">
                  ₹{product.mrp.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <p className="text-[11px] text-emerald-700 font-semibold">
              All Taxes &amp; Shipping Included · Save {savingsPct}%
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => addItem(product, 1)}
            className="flex-1 bg-sky-600 hover:bg-sky-700 text-white py-2.5 px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm shadow-sky-600/20 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add to Cart
          </button>
          <Link
            href={`/products/${product.id}`}
            className="px-3.5 py-2.5 rounded-full border border-sky-200 hover:border-sky-300 bg-sky-50/70 text-sky-800 text-xs font-semibold inline-flex items-center gap-0.5"
          >
            Specs <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
