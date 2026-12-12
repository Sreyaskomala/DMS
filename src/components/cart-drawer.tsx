'use client';

import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2, Truck, ShieldCheck } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface ConfirmedOrder {
  orderId: string;
  totalAmount: number;
  customerName: string;
  mobile: string;
  cityState: string;
  pincode: string;
  itemsSummary: { name: string; quantity: number; lineTotal: number }[];
}

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQty, removeItem, clearCart, subtotal, totalItems } = useCart();

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [cityState, setCityState] = useState('Hyderabad, Telangana');
  const [pincode, setPincode] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [rxNote, setRxNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);

  if (!isOpen) return null;

  const hasRxItems = items.some((i) => i.product.prescriptionRequired);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !address.trim() || !pincode.trim() || !mobile.trim()) {
      setErrorMsg('Please fill in Name, Full Address, PIN Code, and Mobile Number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name.trim(),
          address: address.trim(),
          cityState: cityState.trim(),
          pincode: pincode.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          rxNote: rxNote.trim(),
          items: items.map((i) => ({
            id: i.product.id,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Could not place order. Please check your details.');
      } else {
        setConfirmed({
          orderId: data.orderId,
          totalAmount: data.totalAmount,
          customerName: name.trim(),
          mobile: mobile.trim(),
          cityState: cityState.trim(),
          pincode: pincode.trim(),
          itemsSummary: data.items,
        });
        clearCart();
      }
    } catch {
      setErrorMsg('Network error placing order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50">
      <div className="fixed inset-0" onClick={closeCart} />

      <div className="relative z-10 w-full max-w-lg bg-white h-full border-l border-sky-100 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-sky-100 bg-sky-50/70">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-sky-600" />
            <div>
              <h2 className="font-display font-bold text-slate-900 text-base">
                Your Diabetes Care Cart ({totalItems})
              </h2>
              <p className="text-xs text-slate-500">All prices inclusive of GST &amp; Pan-India delivery</p>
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {confirmed ? (
            <div className="bg-sky-50/80 border border-sky-200 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-mono font-bold uppercase tracking-wider text-sky-700">
                    Order Confirmed · Proforma Summary
                  </p>
                  <h3 className="font-display font-extrabold text-slate-900 text-lg">{confirmed.orderId}</h3>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                Thank you, <strong>{confirmed.customerName}</strong>. Your order for{' '}
                <strong>
                  {confirmed.cityState} – {confirmed.pincode}
                </strong>{' '}
                has been registered. Our dispatch team will send official proforma invoice &amp; company
                payment details to your mobile ({confirmed.mobile}).
              </p>

              <div className="bg-white border border-sky-100 rounded-2xl p-4 space-y-2 text-xs">
                {confirmed.itemsSummary.map((line) => (
                  <div key={line.name} className="flex justify-between text-slate-700">
                    <span>
                      {line.name} × {line.quantity}
                    </span>
                    <span className="font-mono font-bold">₹{line.lineTotal.toLocaleString('en-IN')}</span>
                  </div>
                ))}
                <div className="border-t border-sky-100 pt-2 flex justify-between font-bold text-slate-900 text-sm">
                  <span>All-Inclusive Total</span>
                  <span className="font-mono text-sky-700">
                    ₹{confirmed.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-600 bg-white border border-sky-100 rounded-xl p-3 flex items-center gap-2">
                <Truck className="w-4 h-4 text-sky-600 shrink-0" />
                <span>Estimated delivery: 4–5 working days across India (Mon–Sat dispatch).</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setConfirmed(null);
                  closeCart();
                }}
                className="w-full py-3 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <ShoppingBag className="w-10 h-10 text-sky-300 mx-auto" />
              <p className="text-base font-bold text-slate-900">Your cart is empty</p>
              <p className="text-sm text-slate-500 max-w-xs mx-auto">
                Add FreeStyle Libre 2 Plus, Sinocare iCan i6, Linx CGM, Insulins, or Diabetes Care
                essentials to checkout.
              </p>
            </div>
          ) : (
            <>
              {/* Cart items list */}
              <div className="space-y-3">
                {items.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="bg-sky-50/50 border border-sky-100 rounded-2xl p-4 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <span className="font-mono text-[11px] font-semibold text-sky-700">
                        {product.brand} · {product.category}
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm leading-snug">{product.name}</h4>
                      <p className="text-xs text-slate-500">{product.unitLabel}</p>
                      <p className="font-mono text-sm font-extrabold text-sky-700 pt-1">
                        ₹{(product.price * quantity).toLocaleString('en-IN')}{' '}
                        <span className="text-[11px] font-normal text-slate-400">
                          (₹{product.price.toLocaleString('en-IN')} / unit)
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex items-center border border-sky-200 bg-white rounded-full px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1 text-slate-600 hover:text-sky-700 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-mono font-bold text-slate-900">{quantity}</span>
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
                        className="text-xs text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Checkout Form */}
              <form onSubmit={handleCheckout} className="space-y-3.5 pt-4 border-t border-sky-100">
                <h3 className="font-display font-bold text-slate-900 text-sm">
                  Delivery Details (Pan-India · 4–5 Working Days)
                </h3>

                {errorMsg && (
                  <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                    {errorMsg}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Patient or Receiver Name"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Complete Shipping Address *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House No, Street, Landmark, Locality"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">City &amp; State *</label>
                    <input
                      type="text"
                      required
                      value={cityState}
                      onChange={(e) => setCityState(e.target.value)}
                      placeholder="Hyderabad, Telangana / Vizag, AP"
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">PIN Code *</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 500005"
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm font-mono text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mobile Number (WhatsApp) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm font-mono text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="for invoice copy"
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                </div>

                {hasRxItems && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-1.5">
                    <p className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                      Prescription Verification Note (Rx Items Included)
                    </p>
                    <input
                      type="text"
                      value={rxNote}
                      onChange={(e) => setRxNote(e.target.value)}
                      placeholder="Prescribing Doctor Name / Clinic (Rx verified via WhatsApp before dispatch)"
                      className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-500"
                    />
                  </div>
                )}

                {/* Total Summary */}
                <div className="bg-sky-50 border border-sky-100 rounded-2xl p-4 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Pan-India Shipping (4–5 Working Days)</span>
                    <span className="font-semibold text-emerald-700">Included (₹0)</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>GST &amp; Cold-Chain Packaging</span>
                    <span className="font-semibold text-emerald-700">Included</span>
                  </div>
                  <div className="border-t border-sky-200 pt-2 flex justify-between font-bold text-slate-900 text-base">
                    <span>Payable Total</span>
                    <span className="font-mono text-sky-700">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-full bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-semibold text-sm shadow-md shadow-sky-600/20 cursor-pointer"
                >
                  {submitting ? 'Generating Order...' : `Confirm Order · ₹${subtotal.toLocaleString('en-IN')}`}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
