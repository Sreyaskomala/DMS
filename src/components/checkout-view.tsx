'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Snowflake,
  Trash2,
  Truck,
  Wallet,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';

type PaymentChoice = 'online' | 'cod';

interface ConfirmedReceipt {
  orderId: string;
  paymentStatus: string;
  paymentMethod: string;
  paymentReference?: string;
  totalAmount: number;
  customerName: string;
  address: string;
  cityState: string;
  pincode: string;
  mobile: string;
  rxNote?: string;
  items: { id: string; name: string; quantity: number; unitPrice: number; lineTotal: number }[];
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutView() {
  const { items, subtotal, totalItems, updateQty, removeItem, clearCart } = useCart();

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [cityState, setCityState] = useState('Hyderabad, Telangana');
  const [pincode, setPincode] = useState('');
  const [rxNote, setRxNote] = useState('');
  const [paymentChoice, setPaymentChoice] = useState<PaymentChoice>('online');
  const [upiModeShown, setUpiModeShown] = useState<{
    upiId: string;
    receipt: string;
    amountInr: number;
  } | null>(null);
  const [upiTxnRef, setUpiTxnRef] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmed, setConfirmed] = useState<ConfirmedReceipt | null>(null);

  const hasRxItems = items.some((i) => i.product.prescriptionRequired);
  const hasColdChain = items.some((i) => i.product.coldChain);
  const isPriorityCorridor = pincode.startsWith('50') || pincode.startsWith('53') || pincode.startsWith('52');

  const finalizeDirectOrder = async (mode: 'upi' | 'cod', txnRef?: string) => {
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
        paymentMethod: mode,
        upiTxnRef: txnRef?.trim() || '',
        items: items.map((i) => ({ id: i.product.id, quantity: i.quantity })),
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Unable to place order.');
    }

    setConfirmed({
      orderId: data.orderId,
      paymentStatus: data.paymentStatus,
      paymentMethod: data.paymentMethod,
      paymentReference: data.paymentReference,
      totalAmount: data.totalAmount,
      customerName: name.trim(),
      address: address.trim(),
      cityState: cityState.trim(),
      pincode: pincode.trim(),
      mobile: mobile.trim(),
      rxNote: rxNote.trim(),
      items: data.items,
    });
    setUpiModeShown(null);
    clearCart();
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('Your cart is empty.');
      return;
    }
    if (!name.trim() || !address.trim() || !/^\d{6}$/.test(pincode) || mobile.trim().length < 10) {
      setErrorMsg('Enter valid Name, Full Address, 6-digit PIN Code, and 10-digit Mobile.');
      return;
    }

    setSubmitting(true);
    try {
      if (paymentChoice === 'cod') {
        await finalizeDirectOrder('cod');
        return;
      }

      // Online payment requested: ask server if Razorpay live mode or direct UPI mode is active
      const createRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ id: i.product.id, quantity: i.quantity })),
        }),
      });
      const createData = await createRes.json();
      if (!createRes.ok || !createData.success) {
        throw new Error(createData.error || 'Could not start online payment.');
      }

      if (createData.mode === 'razorpay' && createData.keyId && createData.razorpayOrderId) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          throw new Error('Could not load Razorpay checkout. Please try UPI or Pay on Delivery.');
        }

        const rzp = new window.Razorpay({
          key: createData.keyId,
          amount: createData.amount,
          currency: createData.currency || 'INR',
          name: 'Insulin Inside',
          description: `Diabetes Store Order (${createData.receipt})`,
          order_id: createData.razorpayOrderId,
          prefill: {
            name: name.trim(),
            email: email.trim() || undefined,
            contact: mobile.trim(),
          },
          theme: { color: '#0284C7' },
          handler: async (response) => {
            try {
              const verifyRes = await fetch('/api/payment/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  ...response,
                  customerName: name.trim(),
                  address: address.trim(),
                  cityState: cityState.trim(),
                  pincode: pincode.trim(),
                  mobile: mobile.trim(),
                  email: email.trim(),
                  rxNote: rxNote.trim(),
                  items: items.map((i) => ({ id: i.product.id, quantity: i.quantity })),
                }),
              });
              const verifyData = await verifyRes.json();
              if (!verifyRes.ok || !verifyData.success) {
                setErrorMsg(verifyData.error || 'Payment verification failed.');
                setSubmitting(false);
                return;
              }
              setConfirmed({
                orderId: verifyData.orderId,
                paymentStatus: verifyData.paymentStatus,
                paymentMethod: verifyData.paymentMethod,
                paymentReference: verifyData.paymentReference,
                totalAmount: verifyData.totalAmount,
                customerName: name.trim(),
                address: address.trim(),
                cityState: cityState.trim(),
                pincode: pincode.trim(),
                mobile: mobile.trim(),
                rxNote: rxNote.trim(),
                items: verifyData.items,
              });
              clearCart();
            } catch {
              setErrorMsg('Payment verified failed on network. Save your Razorpay payment ID.');
            } finally {
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: () => setSubmitting(false),
          },
        });
        rzp.open();
        return;
      }

      // Direct UPI checkout step when Razorpay keys are not set yet
      setUpiModeShown({
        upiId: createData.upiId,
        receipt: createData.receipt,
        amountInr: createData.amountInr,
      });
      setSubmitting(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong placing your order.');
      setSubmitting(false);
    }
  };

  const handleConfirmDirectUpi = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      await finalizeDirectOrder('upi', upiTxnRef);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to confirm UPI order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    const waText = encodeURIComponent(
      `New Order Confirmed on Insulin Inside\n` +
        `Order ID: ${confirmed.orderId}\n` +
        `Name: ${confirmed.customerName}\n` +
        `Mobile: ${confirmed.mobile}\n` +
        `Address: ${confirmed.address}, ${confirmed.cityState} - ${confirmed.pincode}\n` +
        `Payment: ${confirmed.paymentMethod} (${confirmed.paymentStatus})${
          confirmed.paymentReference ? ` | Ref: ${confirmed.paymentReference}` : ''
        }\n` +
        `Items:\n${confirmed.items
          .map((i) => `- ${i.name} x ${i.quantity} = Rs.${i.lineTotal}`)
          .join('\n')}\n` +
        `Total: Rs.${confirmed.totalAmount}`
    );

    return (
      <div className="container mx-auto px-4 sm:px-6 max-w-3xl py-10">
        <div className="bg-white border border-sky-200 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-sky-100">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700">
                  Order Confirmed · Ready for Dispatch
                </p>
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
                  {confirmed.orderId}
                </h1>
              </div>
            </div>

            <span className="px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-xs font-bold text-sky-800">
              {confirmed.paymentStatus === 'PAID'
                ? 'Paid Online'
                : confirmed.paymentStatus === 'UPI_PAYMENT_SUBMITTED'
                ? 'UPI Paid / Verifying'
                : 'Pay on Delivery (COD)'}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm bg-sky-50/60 border border-sky-100 rounded-2xl p-4">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase mb-1">Ship To</p>
              <p className="font-bold text-slate-900">{confirmed.customerName}</p>
              <p className="text-slate-600">
                {confirmed.address}, {confirmed.cityState} – {confirmed.pincode}
              </p>
              <p className="font-mono text-xs text-slate-700 mt-1">Mobile: {confirmed.mobile}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase mb-1">Payment &amp; Dispatch</p>
              <p className="font-semibold text-slate-900">{confirmed.paymentMethod}</p>
              {confirmed.paymentReference && (
                <p className="font-mono text-xs text-sky-700">Ref: {confirmed.paymentReference}</p>
              )}
              <p className="text-xs text-emerald-700 font-semibold mt-1">
                ETA: 4–5 Working Days (Mon–Sat dispatch)
              </p>
            </div>
          </div>

          <div className="border border-sky-100 rounded-2xl overflow-hidden">
            <div className="bg-sky-50/70 px-4 py-2.5 text-xs font-bold uppercase text-slate-600 flex justify-between">
              <span>Order Items</span>
              <span>All-Inclusive INR</span>
            </div>
            <div className="divide-y divide-sky-100 px-4">
              {confirmed.items.map((item) => (
                <div key={item.id} className="py-3 flex justify-between gap-4 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      ₹{item.unitPrice.toLocaleString('en-IN')} × {item.quantity}
                    </p>
                  </div>
                  <p className="font-mono font-bold text-slate-900">
                    ₹{item.lineTotal.toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
            <div className="bg-sky-50 px-4 py-3.5 border-t border-sky-100 flex justify-between font-bold text-slate-900 text-base">
              <span>Total Paid / Payable (Incl. GST &amp; Shipping)</span>
              <span className="font-mono text-sky-700">₹{confirmed.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 print:hidden">
            <a
              href={`https://wa.me/919849012345?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 px-6 rounded-full text-sm font-bold text-center inline-flex items-center justify-center gap-2"
            >
              Send Order on WhatsApp Dispatch
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-6 py-3.5 rounded-full border border-sky-200 bg-white hover:bg-sky-50 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print Receipt
            </button>
            <Link
              href="/marketplace"
              className="px-6 py-3.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold text-center"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 sm:px-6 max-w-xl py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center mx-auto text-sky-600">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="font-display font-extrabold text-2xl text-slate-900">Your cart is empty</h1>
        <p className="text-sm text-slate-600">
          Pick FreeStyle Libre 2 Plus, Sinocare iCan i6, Linx CGM, Insulins, or Diabetes medicines to checkout.
        </p>
        <Link
          href="/marketplace"
          className="inline-flex items-center justify-center bg-sky-600 hover:bg-sky-700 text-white px-7 py-3.5 rounded-full text-sm font-semibold"
        >
          Browse Diabetes Store →
        </Link>
      </div>
    );
  }

  const upiPayUri = upiModeShown
    ? `upi://pay?pa=${encodeURIComponent(upiModeShown.upiId)}&pn=${encodeURIComponent(
        'Insulin Inside'
      )}&am=${upiModeShown.amountInr}&cu=INR&tn=${encodeURIComponent(upiModeShown.receipt)}`
    : '';

  return (
    <div className="container mx-auto px-4 sm:px-6 py-10 max-w-6xl">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/marketplace" className="text-xs font-bold text-sky-700 hover:text-amber-600">
            ← Back to Store
          </Link>
          <h1 className="font-display font-extrabold text-3xl text-slate-900 mt-1">
            Fast Checkout &amp; Payment
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 bg-white border border-sky-100 px-3.5 py-2 rounded-full text-xs font-semibold text-slate-700">
          <ShieldCheck className="w-4 h-4 text-sky-600" /> Taxes &amp; Pan-India Shipping Included
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Delivery Form + Payment */}
        <form onSubmit={handleCheckoutSubmit} className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900">1. Shipping Details</h2>

            {errorMsg && (
              <div className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
                {errorMsg}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Receiver Name"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Mobile Number (WhatsApp) *</label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm font-mono text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Complete Street Address *</label>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Flat / House No, Building, Street, Landmark"
                className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white resize-none"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">City &amp; State *</label>
                <input
                  type="text"
                  required
                  value={cityState}
                  onChange={(e) => setCityState(e.target.value)}
                  placeholder="Hyderabad, Telangana"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">6-Digit PIN Code *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="500034"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm font-mono text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Invoice copy"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
            </div>

            {pincode.length === 6 && (
              <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2 flex items-center gap-2">
                <Truck className="w-4 h-4 shrink-0" />
                {isPriorityCorridor
                  ? `PIN ${pincode}: Express 1–2 Working Day Telangana / AP Corridor Eligible`
                  : `PIN ${pincode}: 4–5 Working Day Insured Pan-India Courier Included`}
              </div>
            )}

            {hasRxItems && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-1.5">
                <p className="text-xs font-bold text-amber-900">
                  Doctor / Clinic Name (Prescription verified on WhatsApp before dispatch)
                </p>
                <input
                  type="text"
                  value={rxNote}
                  onChange={(e) => setRxNote(e.target.value)}
                  placeholder="Optional: Doctor or clinic name"
                  className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-500"
                />
              </div>
            )}
          </div>

          {/* 2. Payment Selector */}
          <div className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900">2. Payment Method</h2>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setPaymentChoice('online');
                  setUpiModeShown(null);
                }}
                className={`p-4 rounded-2xl border text-left cursor-pointer ${
                  paymentChoice === 'online'
                    ? 'border-sky-600 bg-sky-50/70 ring-1 ring-sky-600'
                    : 'border-sky-100 bg-white hover:border-sky-300'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                  <CreditCard className="w-4 h-4 text-sky-600" /> Pay Online (UPI / Cards)
                </div>
                <p className="text-xs text-slate-500 mt-1">GPay, PhonePe, Paytm, Cards &amp; NetBanking</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentChoice('cod');
                  setUpiModeShown(null);
                }}
                className={`p-4 rounded-2xl border text-left cursor-pointer ${
                  paymentChoice === 'cod'
                    ? 'border-sky-600 bg-sky-50/70 ring-1 ring-sky-600'
                    : 'border-sky-100 bg-white hover:border-sky-300'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                  <Wallet className="w-4 h-4 text-amber-600" /> Pay on Delivery (COD)
                </div>
                <p className="text-xs text-slate-500 mt-1">Pay cash or UPI when parcel reaches you</p>
              </button>
            </div>

            {upiModeShown ? (
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-mono font-bold uppercase text-sky-700">Direct UPI Transfer</p>
                    <p className="font-display font-extrabold text-xl text-slate-900">
                      Pay ₹{upiModeShown.amountInr.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <Smartphone className="w-7 h-7 text-sky-600" />
                </div>

                <div className="bg-white border border-sky-100 rounded-xl p-3.5 text-xs space-y-2">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-slate-500">UPI ID:</span>
                    <span className="font-mono font-bold text-slate-900">{upiModeShown.upiId}</span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-slate-500">Order Ref:</span>
                    <span className="font-mono font-semibold text-slate-700">{upiModeShown.receipt}</span>
                  </div>
                  <a
                    href={upiPayUri}
                    className="block w-full text-center bg-sky-600 hover:bg-sky-700 text-white py-2.5 rounded-xl font-bold mt-2"
                  >
                    Open UPI App to Pay ₹{upiModeShown.amountInr.toLocaleString('en-IN')}
                  </a>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    UPI Transaction ID / UTR (Optional — or confirm &amp; share screenshot on WhatsApp)
                  </label>
                  <input
                    type="text"
                    value={upiTxnRef}
                    onChange={(e) => setUpiTxnRef(e.target.value)}
                    placeholder="e.g. 432198765432"
                    className="w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 outline-none focus:border-sky-500"
                  />
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmDirectUpi}
                  className="w-full py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
                >
                  {submitting ? 'Confirming Order...' : 'Complete Order & Dispatch'}
                </button>
              </div>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-full bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-sm sm:text-base shadow-lg shadow-sky-600/20 cursor-pointer"
              >
                {submitting
                  ? 'Processing Order...'
                  : paymentChoice === 'online'
                  ? `Pay Now · ₹${subtotal.toLocaleString('en-IN')}`
                  : `Place COD Order · ₹${subtotal.toLocaleString('en-IN')}`}
              </button>
            )}
          </div>
        </form>

        {/* Right: Order Bag Summary */}
        <aside className="lg:col-span-5 bg-white border border-sky-100 rounded-3xl p-6 shadow-xs space-y-5 lg:sticky lg:top-28">
          <div className="flex items-center justify-between border-b border-sky-100 pb-3">
            <h2 className="font-display font-bold text-base text-slate-900">
              Order Summary ({totalItems} {totalItems === 1 ? 'item' : 'items'})
            </h2>
            <Link href="/marketplace" className="text-xs font-semibold text-sky-600 hover:text-amber-600">
              + Add more
            </Link>
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex items-center gap-3 bg-sky-50/50 border border-sky-100 rounded-2xl p-3"
              >
                <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-white border border-sky-100 shrink-0 p-1">
                  <Image src={product.image} alt={product.name} fill className="object-contain" sizes="64px" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-xs sm:text-sm text-slate-900 truncate">{product.name}</h3>
                  <p className="text-[11px] text-slate-500">{product.unitLabel}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className="inline-flex items-center border border-sky-200 bg-white rounded-full px-1 py-0.5">
                      <button
                        type="button"
                        onClick={() => updateQty(product.id, quantity - 1)}
                        className="p-0.5 text-slate-600 cursor-pointer"
                        aria-label="Decrease"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs font-mono font-bold">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(product.id, quantity + 1)}
                        className="p-0.5 text-slate-600 cursor-pointer"
                        aria-label="Increase"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(product.id)}
                      className="text-[11px] text-rose-600 hover:text-rose-700 inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-mono text-sm font-bold text-slate-900">
                    ₹{(product.price * quantity).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-xs border-t border-sky-100 pt-4">
            <div className="flex justify-between text-slate-600">
              <span>GST &amp; Taxes</span>
              <span className="font-semibold text-emerald-700">Included</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Pan-India Courier (4–5 Days)</span>
              <span className="font-semibold text-emerald-700">FREE (₹0)</span>
            </div>
            {hasColdChain && (
              <div className="flex justify-between text-sky-700 font-semibold">
                <span className="inline-flex items-center gap-1">
                  <Snowflake className="w-3.5 h-3.5" /> 2°C–8°C Cold-Chain Gel Pack
                </span>
                <span>Included</span>
              </div>
            )}
            <div className="border-t border-sky-100 pt-3 flex justify-between font-bold text-slate-900 text-base">
              <span>Total Payable</span>
              <span className="font-mono text-sky-700">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
