'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Plus, Minus, Zap } from 'lucide-react';
import type { StoreProduct } from '@/lib/store-catalog';
import { useCart } from '@/context/CartContext';

export function AddToCartButton({ product }: { product: StoreProduct }) {
  const router = useRouter();
  const { items, addItem } = useCart();
  const existingQty = items.find((i) => i.product.id === product.id)?.quantity ?? 0;
  const maxRemaining = Math.max(0, (product.stockQty ?? 0) - existingQty);
  const [qty, setQty] = useState(1);

  const clampedQty = Math.min(Math.max(1, qty), Math.max(1, maxRemaining));
  const canAddMore = maxRemaining > 0;

  const handleBuyNow = () => {
    if (canAddMore) {
      addItem(product, clampedQty, false);
    }
    router.push('/checkout');
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center border border-sky-200 bg-white rounded-full px-2 py-1.5">
          <button
            type="button"
            disabled={clampedQty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label={`Decrease quantity for ${product.name}`}
            className="p-1.5 text-slate-700 hover:text-sky-700 disabled:opacity-40 cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="px-4 font-mono font-bold text-sm text-slate-900">{clampedQty}</span>
          <button
            type="button"
            disabled={!canAddMore || clampedQty >= maxRemaining}
            onClick={() => setQty((q) => Math.min(maxRemaining, q + 1))}
            aria-label={`Increase quantity for ${product.name}`}
            className="p-1.5 text-slate-700 hover:text-sky-700 disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          disabled={!canAddMore}
          onClick={() => addItem(product, clampedQty, true)}
          className="flex-1 sm:flex-initial bg-sky-700 hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-600 text-white px-6 py-3.5 rounded-full font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          {canAddMore
            ? `Add to Cart · ₹${(product.price * clampedQty).toLocaleString('en-IN')}`
            : `All ${product.stockQty} units in Cart`}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          className="flex-1 sm:flex-initial bg-amber-400 hover:bg-amber-500 text-slate-950 px-7 py-3.5 rounded-full font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Zap className="w-4 h-4" />
          {existingQty > 0 ? 'Go to Checkout' : 'Buy Now'}
        </button>
      </div>

      {existingQty > 0 && (
        <p className="text-xs font-semibold text-sky-800">
          {existingQty} unit(s) currently in your cart ({maxRemaining} more available).
        </p>
      )}
    </div>
  );
}
