'use client';

import { useState } from 'react';
import { ShoppingBag, Plus, Minus } from 'lucide-react';
import type { StoreProduct } from '@/lib/store-catalog';
import { useCart } from '@/context/CartContext';

export function AddToCartButton({ product }: { product: StoreProduct }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);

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
        onClick={() => addItem(product, qty)}
        className="flex-1 sm:flex-initial bg-sky-600 hover:bg-sky-700 text-white px-8 py-3.5 rounded-full font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-sky-600/20 cursor-pointer"
      >
        <ShoppingBag className="w-4 h-4" />
        Add to Cart · ₹{(product.price * qty).toLocaleString('en-IN')}
      </button>
    </div>
  );
}
