'use client';

import Image from 'next/image';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQty, removeItem, subtotal, totalItems } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50">
      <div className="fixed inset-0" onClick={closeCart} />

      <div className="relative z-10 w-full max-w-md bg-white h-full border-l border-sky-100 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-sky-100 bg-sky-50/70">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-sky-600" />
            <div>
              <h2 className="font-display font-bold text-slate-900 text-base">
                Your Cart ({totalItems})
              </h2>
              <p className="text-[11px] text-slate-500">All taxes &amp; Pan-India delivery included</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="h-8 w-8 rounded-full bg-white border border-sky-200 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-20 space-y-3">
              <ShoppingBag className="w-10 h-10 text-sky-300 mx-auto" />
              <p className="text-base font-bold text-slate-900">Your cart is empty</p>
              <p className="text-sm text-slate-500 max-w-xs mx-auto">
                Add FreeStyle Libre 2 Plus, Sinocare iCan i6, Linx CGM, or Diabetes Meds to checkout.
              </p>
              <Link
                href="/marketplace"
                onClick={closeCart}
                className="inline-flex items-center gap-1.5 bg-sky-600 text-white px-5 py-2.5 rounded-full text-xs font-semibold"
              >
                Shop Catalog <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="bg-sky-50/50 border border-sky-100 rounded-2xl p-3.5 flex items-center gap-3"
              >
                <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-white border border-sky-100 shrink-0 p-1">
                  <Image src={product.image} alt={product.name} fill className="object-contain" sizes="64px" />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <span className="font-mono text-[10px] font-semibold text-sky-700">
                    {product.brand}
                  </span>
                  <h3 className="font-bold text-slate-900 text-xs sm:text-sm leading-snug truncate">
                    {product.name}
                  </h3>
                  <p className="font-mono text-sm font-extrabold text-sky-700">
                    ₹{(product.price * quantity).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <div className="flex items-center border border-sky-200 bg-white rounded-full px-1 py-0.5">
                    <button
                      type="button"
                      onClick={() => updateQty(product.id, quantity - 1)}
                      aria-label="Decrease quantity"
                      className="p-1 text-slate-600 hover:text-sky-700 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2 text-xs font-mono font-bold text-slate-900">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(product.id, quantity + 1)}
                      aria-label="Increase quantity"
                      className="p-1 text-slate-600 hover:text-sky-700 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(product.id)}
                    className="text-[11px] text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Sticky Checkout Footer */}
        {items.length > 0 && (
          <div className="border-t border-sky-100 bg-sky-50/70 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold">
              <Truck className="w-4 h-4 shrink-0" />
              <span>Free 4–5 Day Pan-India Delivery &amp; All Taxes Included</span>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-slate-700">Total Payable</span>
              <span className="font-display font-extrabold text-2xl text-slate-900">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="w-full py-3.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-sky-600/20"
            >
              Proceed to Checkout &amp; Pay <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
