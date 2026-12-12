'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Eye,
  FileText,
  Heart,
  Minus,
  Plus,
  Scale,
  ShoppingBag,
  Snowflake,
  Zap,
} from 'lucide-react';
import type { StoreProduct } from '@/lib/store-catalog';
import { useCart } from '@/context/CartContext';

export function ProductCard({ product }: { product: StoreProduct }) {
  const router = useRouter();
  const {
    items,
    addItem,
    updateQty,
    wishlistIds,
    toggleWishlist,
    compareProducts,
    toggleCompare,
    openQuickView,
  } = useCart();

  const cartItem = items.find((i) => i.product.id === product.id);
  const isWishlisted = wishlistIds.includes(product.id);
  const isComparing = compareProducts.some((p) => p.id === product.id);
  const savings = Math.max(0, product.mrp - product.price);
  const savingsPct = product.mrp > 0 ? Math.round((savings / product.mrp) * 100) : 0;
  const maxStock = Math.max(0, product.stockQty ?? 0);
  const outOfStock = maxStock <= 0;
  const lowStock = !outOfStock && maxStock <= 8;
  const atStockLimit = Boolean(cartItem && cartItem.quantity >= maxStock);

  const handleBuyNow = () => {
    if (outOfStock) return;
    if (!cartItem) {
      addItem(product, 1, false);
    }
    router.push('/checkout');
  };

  return (
    <article className="bg-white border border-sky-100 hover:border-sky-300 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between">
      <div>
        <div className="relative aspect-[4/3] bg-white border-b border-sky-100 overflow-hidden p-3">
          <Link href={`/products/${product.id}`} className="block relative w-full h-full">
            <Image
              src={product.image}
              alt={`${product.name} — ${product.brand}`}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          </Link>

          {/* Left Badges (High WCAG Contrast) */}
          <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1 pointer-events-none">
            {outOfStock ? (
              <span className="bg-rose-700 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                Out of Stock
              </span>
            ) : savingsPct > 0 ? (
              <span className="bg-amber-400 text-slate-950 text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                Save {savingsPct}%
              </span>
            ) : null}

            {product.coldChain && (
              <span className="inline-flex items-center gap-1 bg-sky-50 text-sky-900 border border-sky-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                <Snowflake className="w-3 h-3 text-sky-700" /> 2°C–8°C
              </span>
            )}
            {product.prescriptionRequired && (
              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                <FileText className="w-3 h-3 text-amber-700" /> Rx
              </span>
            )}
          </div>

          {/* Accessible Quick Action Buttons */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={
                isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`
              }
              className={`w-7 h-7 rounded-full border flex items-center justify-center shadow-xs cursor-pointer ${
                isWishlisted
                  ? 'bg-rose-600 border-rose-600 text-white'
                  : 'bg-white/95 border-sky-200 text-slate-600 hover:text-rose-600'
              }`}
            >
              <Heart className="w-3.5 h-3.5" fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={() => openQuickView(product)}
              aria-label={`Quick view ${product.name}`}
              className="w-7 h-7 rounded-full border border-sky-200 bg-white/95 text-slate-600 hover:text-sky-800 flex items-center justify-center shadow-xs cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(product)}
              aria-label={
                isComparing ? `Remove ${product.name} from comparison` : `Compare ${product.name}`
              }
              className={`w-7 h-7 rounded-full border flex items-center justify-center shadow-xs cursor-pointer ${
                isComparing
                  ? 'bg-sky-700 border-sky-700 text-white'
                  : 'bg-white/95 border-sky-200 text-slate-600 hover:text-sky-800'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-sky-800 truncate">
              {product.brand}
            </span>
            {outOfStock ? (
              <span className="text-[11px] font-bold text-rose-700 shrink-0">0 left</span>
            ) : lowStock ? (
              <span className="text-[11px] font-bold text-amber-800 shrink-0">
                Only {maxStock} left
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                In Stock ({maxStock})
              </span>
            )}
          </div>

          <Link href={`/products/${product.id}`} className="block">
            <h3 className="font-display font-bold text-slate-900 text-base leading-snug hover:text-sky-700 line-clamp-2 min-h-[2.6rem]">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-slate-600 truncate">{product.unitLabel}</p>
        </div>
      </div>

      {/* Price & High-Contrast Actions (F13) */}
      <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-2 border-t border-sky-50 space-y-3">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-display font-extrabold text-xl text-slate-900">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {savings > 0 && (
              <span className="text-xs text-slate-600 line-through font-mono">
                ₹{product.mrp.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-600">All taxes &amp; India delivery included</p>
        </div>

        <div className="flex items-center gap-2">
          {outOfStock ? (
            <button
              type="button"
              disabled
              className="w-full bg-slate-100 text-slate-600 py-2.5 px-3 rounded-xl text-xs font-semibold cursor-not-allowed"
            >
              Currently Out of Stock
            </button>
          ) : cartItem ? (
            <>
              <div className="flex-1 flex items-center justify-between border border-sky-700 bg-sky-50 rounded-xl px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => updateQty(product.id, cartItem.quantity - 1)}
                  aria-label={`Decrease quantity of ${product.name}`}
                  className="w-7 h-7 rounded-lg bg-white border border-sky-200 text-sky-800 hover:bg-sky-700 hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-xs font-bold text-sky-950">
                  {cartItem.quantity} in cart
                </span>
                <button
                  type="button"
                  disabled={atStockLimit}
                  onClick={() => updateQty(product.id, cartItem.quantity + 1)}
                  aria-label={`Increase quantity of ${product.name}`}
                  className="w-7 h-7 rounded-lg bg-white border border-sky-200 text-sky-800 hover:bg-sky-700 hover:text-white disabled:opacity-40 flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={handleBuyNow}
                className="px-3.5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
              >
                <Zap className="w-3.5 h-3.5" />
                Buy Now
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => addItem(product, 1, false)}
                className="flex-1 bg-sky-700 hover:bg-sky-800 text-white py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Add to Cart
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="px-3.5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
              >
                <Zap className="w-3.5 h-3.5" />
                Buy Now
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
