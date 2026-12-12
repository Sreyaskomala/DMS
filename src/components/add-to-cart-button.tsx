'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Plus, Minus, Zap } from 'lucide-react';
import type { StoreProduct } from '@/lib/store-catalog';
import { useCart } from '@/context/CartContext';

export function AddToCartButton({ product }: { product: StoreProduct }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);

  const handleBuyNow = () => {
    addItem(product, qty, false);
    router.push('/checkout');
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="inline-flex items-center border border-sky-200 bg-white rounded-full px-2 py-1.5">
        <button
          type="button"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          aria-label="Decrease quantity"
          className="p-1.5 text-slate-600 hover:text-sky-700 cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="px-4 font-mono font-bold text-sm text-slate-900">{qty}</span>
        <button
          type="button"
          onClick={() => setQty((q) => Math.min(20, q + 1))}
          aria-label="Increase quantity"
          className="p-1.5 text-slate-600 hover:text-sky-700 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => addItem(product, qty, true)}
        className="flex-1 sm:flex-initial bg-sky-600 hover:bg-sky-700 text-white px-6 py-3.5 rounded-full font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <ShoppingBag className="w-4 h-4" />
        Add to Cart · ₹{(product.price * qty).toLocaleString('en-IN')}
      </button>

      <button
        type="button"
        onClick={handleBuyNow}
        className="flex-1 sm:flex-initial bg-amber-500 hover:bg-amber-600 text-white px-7 py-3.5 rounded-full font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <Zap className="w-4 h-4" />
        Buy Now
      </button>
    </div>
  );
}
