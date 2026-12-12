'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Minus, Plus, ShoppingBag, Snowflake, X, Zap } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export function QuickViewModal() {
  const router = useRouter();
  const { quickViewProduct, closeQuickView, addItem } = useCart();
  const [qty, setQty] = useState(1);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const outOfStock = (product.stockQty ?? 0) <= 0;
  const savings = Math.max(0, product.mrp - product.price);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 flex items-center justify-center p-4">
      <div className="fixed inset-0" onClick={closeQuickView} />

      <div className="relative z-10 w-full max-w-3xl bg-white border border-sky-100 rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <button
          type="button"
          onClick={closeQuickView}
          aria-label="Close quick view"
          className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-white border border-sky-200 text-slate-600 hover:text-slate-900 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Packshot */}
        <div className="md:col-span-5 bg-white border-b md:border-b-0 md:border-r border-sky-100 p-6 flex items-center justify-center">
          <div className="relative w-full aspect-square">
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-contain"
              sizes="300px"
            />
          </div>
        </div>

        {/* Right Details */}
        <div className="md:col-span-7 p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2 pr-6">
            <span className="font-mono text-[11px] font-bold uppercase text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
              {product.brand}
            </span>
            {product.coldChain && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
                <Snowflake className="w-3 h-3 text-sky-600" /> 2°C–8°C Cold-Chain
              </span>
            )}
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                outOfStock
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {outOfStock ? 'Out of Stock' : `In Stock (${product.stockQty})`}
            </span>
          </div>

          <div>
            <h2 className="font-display font-extrabold text-xl text-slate-900 leading-snug">
              {product.name}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {product.composition} · {product.unitLabel}
            </p>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{product.tagline}</p>

          <ul className="space-y-1.5 text-xs text-slate-700">
            {product.highlights.slice(0, 3).map((h) => (
              <li key={h} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                <span>{h}</span>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-sky-100 space-y-3">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display font-extrabold text-2xl text-slate-900">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {savings > 0 && (
                <span className="text-xs text-slate-400 line-through font-mono">
                  MRP ₹{product.mrp.toLocaleString('en-IN')}
                </span>
              )}
              <span className="text-[11px] font-semibold text-emerald-700">
                All Taxes &amp; Shipping Included
              </span>
            </div>

            {!outOfStock && (
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center border border-sky-200 rounded-full px-1.5 py-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-1 text-slate-600 cursor-pointer"
                    aria-label="Decrease"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2.5 text-xs font-mono font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(20, q + 1))}
                    className="p-1 text-slate-600 cursor-pointer"
                    aria-label="Increase"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addItem(product, qty, true);
                    closeQuickView();
                  }}
                  className="flex-1 bg-sky-600 hover:bg-sky-700 text-white py-2.5 px-4 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
                </button>

                <button
                  type="button"
                  onClick={() => {
                    addItem(product, qty, false);
                    closeQuickView();
                    router.push('/checkout');
                  }}
                  className="bg-amber-500 hover:bg-amber-600 text-white py-2.5 px-4 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" /> Buy Now
                </button>
              </div>
            )}

            <Link
              href={`/products/${product.id}`}
              onClick={closeQuickView}
              className="block text-center text-xs font-bold text-sky-700 hover:text-amber-600 pt-1"
            >
              Read Full Composition, Directions, Side Effects &amp; FAQs →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
