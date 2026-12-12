'use client';

import React, { useEffect, useId, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Snowflake,
  Tag,
  Trash2,
  Truck,
  Upload,
  Wallet,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import {
  detectPinCityMismatch,
  evaluatePincodeDelivery,
  getCurrentDispatchWindow,
} from '@/lib/pincode-serviceability';
import type { StoreProduct } from '@/lib/store-catalog';

type PaymentChoice = 'online' | 'cod';

interface ConfirmedReceipt {
  orderId: string;
  paymentStatus: string;
  paymentMethod: string;
  paymentReference?: string;
  discountAmount?: number;
  couponCode?: string;
  totalAmount: number;
  deliveryEta?: string;
  dispatchWindow?: string;
  customerName: string;
  address: string;
  cityState: string;
  pincode: string;
  mobile: string;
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

function compressPrescriptionImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = document.createElement('img');
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(String(reader.result));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('Invalid prescription image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function CheckoutView() {
  const { items, subtotal, totalItems, updateQty, removeItem, clearCart } = useCart();

  const nameId = useId();
  const mobileId = useId();
  const addressId = useId();
  const cityId = useId();
  const pinId = useId();
  const emailId = useId();
  const rxNoteId = useId();
  const couponId = useId();
  const utrId = useId();

  // Start empty for fresh guest shoppers (F05)
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [cityState, setCityState] = useState('');
  const [pincode, setPincode] = useState('');
  const [rxNote, setRxNote] = useState('');
  const [rxAttachment, setRxAttachment] = useState<string>('');
  const [rxFileName, setRxFileName] = useState<string>('');

  const [liveStockMap, setLiveStockMap] = useState<Record<string, number>>({});
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState('');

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

  // Autofill for signed-in customers + live stock refresh (F03, F05)
  useEffect(() => {
    fetch('/api/customer/me')
      .then((r) => r.json())
      .then((data) => {
        if (data.authenticated && data.customer) {
          setName((prev) => prev || data.customer.name || '');
          setMobile((prev) => prev || data.customer.mobile || '');
          setEmail((prev) => prev || data.customer.email || '');
          setAddress((prev) => prev || data.customer.savedAddress || '');
          setCityState((prev) => prev || data.customer.cityState || '');
          setPincode((prev) => prev || data.customer.pincode || '');
        }
      })
      .catch(() => {});

    fetch('/api/store/products')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.products)) {
          const map: Record<string, number> = {};
          for (const p of data.products as StoreProduct[]) {
            map[p.id] = p.stockQty;
          }
          setLiveStockMap(map);
        }
      })
      .catch(() => {});
  }, []);

  // Revalidate applied coupon whenever cart quantities/items change (C04)
  useEffect(() => {
    if (!appliedCoupon || items.length === 0) {
      if (appliedCoupon && items.length === 0) {
        setAppliedCoupon(null);
        setCouponMsg('');
      }
      return;
    }

    let cancelled = false;
    fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: appliedCoupon.code,
        items: items.map((i) => ({ id: i.product.id, quantity: i.quantity })),
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.valid && data.code) {
          setAppliedCoupon({ code: data.code, discountAmount: data.discountAmount });
          setCouponMsg(data.message);
        } else {
          setAppliedCoupon(null);
          setCouponMsg(data.message || 'Promo code no longer qualifies for current basket.');
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [items, subtotal, appliedCoupon?.code]);

  const hasRxItems = items.some((i) => i.product.prescriptionRequired);
  const hasColdChain = items.some((i) => i.product.coldChain);

  const stockIssues = items
    .map((item) => {
      const avail = liveStockMap[item.product.id] ?? item.product.stockQty ?? 0;
      return item.quantity > avail
        ? { id: item.product.id, name: item.product.name, requested: item.quantity, available: avail }
        : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const pinReady = pincode.length === 6;
  const deliveryQuote = pinReady ? evaluatePincodeDelivery(pincode, hasColdChain) : null;
  const cityPinConflict =
    pinReady && deliveryQuote?.serviceable && cityState.trim()
      ? detectPinCityMismatch(pincode, cityState)
      : null;

  const discountAmount = appliedCoupon?.discountAmount ?? 0;
  const finalPayable = Math.max(1, subtotal - discountAmount);
  const activeDispatchWindow = deliveryQuote?.dispatchWindow ?? getCurrentDispatchWindow();
  const activeEtaSummary = deliveryQuote
    ? deliveryQuote.serviceable
      ? `${deliveryQuote.etaLabel} (${deliveryQuote.regionLabel})`
      : deliveryQuote.etaLabel
    : 'Enter 6-digit PIN for confirmed delivery ETA';

  const handleApplyCoupon = async () => {
    setCouponMsg('');
    if (!couponInput.trim() || items.length === 0) return;
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponInput.trim(),
          items: items.map((i) => ({ id: i.product.id, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (data.valid && data.code) {
        setAppliedCoupon({ code: data.code, discountAmount: data.discountAmount });
        setCouponMsg(data.message);
      } else {
        setAppliedCoupon(null);
        setCouponMsg(data.message || 'Invalid promo code.');
      }
    } catch {
      setCouponMsg('Could not check coupon right now.');
    }
  };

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
        rxAttachment: rxAttachment || undefined,
        couponCode: appliedCoupon?.code || undefined,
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
      discountAmount: data.discountAmount,
      couponCode: data.couponCode,
      totalAmount: data.totalAmount,
      deliveryEta: data.deliveryEta,
      dispatchWindow: data.dispatchWindow,
      customerName: name.trim(),
      address: address.trim(),
      cityState: cityState.trim(),
      pincode: pincode.trim(),
      mobile: mobile.trim(),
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
    if (stockIssues.length > 0) {
      setErrorMsg('Adjust highlighted stock quantities below before proceeding to payment.');
      return;
    }
    if (!name.trim() || !address.trim() || !cityState.trim() || mobile.trim().length < 10) {
      setErrorMsg('Enter Name, Full Address, City & State, and a valid 10-digit Mobile Number.');
      return;
    }
    if (!deliveryQuote || !deliveryQuote.serviceable) {
      setErrorMsg(deliveryQuote?.error || 'Enter a valid serviceable 6-digit Indian PIN code.');
      return;
    }
    if (cityPinConflict) {
      setErrorMsg(cityPinConflict);
      return;
    }

    setSubmitting(true);
    try {
      if (paymentChoice === 'cod') {
        await finalizeDirectOrder('cod');
        return;
      }

      const createRes = await fetch('/api/payment/create-order', {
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
          rxAttachment: rxAttachment || undefined,
          couponCode: appliedCoupon?.code || undefined,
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
                  rxAttachment: rxAttachment || undefined,
                  couponCode: appliedCoupon?.code || undefined,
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
                discountAmount: verifyData.discountAmount,
                couponCode: verifyData.couponCode,
                totalAmount: verifyData.totalAmount,
                deliveryEta: verifyData.deliveryEta,
                dispatchWindow: verifyData.dispatchWindow,
                customerName: name.trim(),
                address: address.trim(),
                cityState: cityState.trim(),
                pincode: pincode.trim(),
                mobile: mobile.trim(),
                items: verifyData.items,
              });
              clearCart();
            } catch {
              // Attempt automatic webhook reconciliation lookup if verification hit network error (C01)
              const recoveryRes = await fetch(
                `/api/payment/status?orderId=${encodeURIComponent(createData.receipt)}`
              ).catch(() => null);
              const recovery = recoveryRes ? await recoveryRes.json().catch(() => null) : null;
              if (recovery?.found && recovery.order?.paymentStatus === 'PAID') {
                setConfirmed({
                  ...recovery.order,
                  address: address.trim(),
                  mobile: mobile.trim(),
                });
                clearCart();
              } else {
                setErrorMsg(
                  `Network drop during verification. Check order ${createData.receipt} via Track Order before retrying.`
                );
              }
            } finally {
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: () => setSubmitting(false),
          },
        });
        rzp.on?.('payment.failed', (failure) => {
          setErrorMsg(
            failure?.error?.description || 'Payment failed or was declined. Retry with UPI or Card.'
          );
          setSubmitting(false);
        });
        rzp.open();
        return;
      }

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
        `Delivery ETA: ${confirmed.deliveryEta || '4-5 working days'}\n` +
        `Items:\n${confirmed.items
          .map((i) => `- ${i.name} x ${i.quantity} = Rs.${i.lineTotal}`)
          .join('\n')}\n` +
        `${confirmed.discountAmount ? `Discount (${confirmed.couponCode}): -Rs.${confirmed.discountAmount}\n` : ''}` +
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
                  Order Confirmed
                </p>
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
                  {confirmed.orderId}
                </h1>
              </div>
            </div>

            <span className="px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-xs font-bold text-sky-900">
              {confirmed.paymentStatus === 'PAID'
                ? 'Paid Online'
                : confirmed.paymentStatus === 'UPI_PAYMENT_SUBMITTED'
                ? 'UPI Submitted / Verifying'
                : 'Pay on Delivery (COD)'}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm bg-sky-50/60 border border-sky-100 rounded-2xl p-4">
            <div>
              <p className="text-xs font-bold text-slate-600 uppercase mb-1">Ship To</p>
              <p className="font-bold text-slate-900">{confirmed.customerName}</p>
              <p className="text-slate-600">
                {confirmed.address}, {confirmed.cityState} – {confirmed.pincode}
              </p>
              <p className="font-mono text-xs text-slate-700 mt-1">Mobile: {confirmed.mobile}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-600 uppercase mb-1">Payment &amp; Dispatch</p>
              <p className="font-semibold text-slate-900">{confirmed.paymentMethod}</p>
              {confirmed.paymentReference && (
                <p className="font-mono text-xs text-sky-800">Ref: {confirmed.paymentReference}</p>
              )}
              <p className="text-xs text-emerald-700 font-semibold mt-1">
                {confirmed.deliveryEta || '4–5 working days'} · {confirmed.dispatchWindow || 'Mon–Sat dispatch'}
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
                    <p className="text-xs text-slate-600">
                      ₹{item.unitPrice.toLocaleString('en-IN')} × {item.quantity}
                    </p>
                  </div>
                  <p className="font-mono font-bold text-slate-900">
                    ₹{item.lineTotal.toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
              {confirmed.discountAmount ? (
                <div className="py-2.5 flex justify-between text-xs font-bold text-emerald-700">
                  <span>Promo Code ({confirmed.couponCode})</span>
                  <span>-₹{confirmed.discountAmount.toLocaleString('en-IN')}</span>
                </div>
              ) : null}
            </div>
            <div className="bg-sky-50 px-4 py-3.5 border-t border-sky-100 flex justify-between font-bold text-slate-900 text-base">
              <span>Total Paid / Payable (Incl. GST &amp; Shipping)</span>
              <span className="font-mono text-sky-800">₹{confirmed.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 print:hidden">
            <a
              href={`https://wa.me/919849012345?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white py-3.5 px-6 rounded-full text-sm font-bold text-center inline-flex items-center justify-center gap-2"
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
              className="px-6 py-3.5 rounded-full bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold text-center"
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
        <div className="w-16 h-16 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center mx-auto text-sky-700">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="font-display font-extrabold text-2xl text-slate-900">Your cart is empty</h1>
        <p className="text-sm text-slate-600">
          Pick FreeStyle Libre 2 Plus, Sinocare iCan i6, Linx CGM, Insulins, or Diabetes medicines to checkout.
        </p>
        <Link
          href="/marketplace"
          className="inline-flex items-center justify-center bg-sky-700 hover:bg-sky-800 text-white px-7 py-3.5 rounded-full text-sm font-semibold"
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
          <Link href="/marketplace" className="text-xs font-bold text-sky-700 hover:text-amber-700">
            ← Back to Store
          </Link>
          <h1 className="font-display font-extrabold text-3xl text-slate-900 mt-1">
            Fast Checkout &amp; Payment
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 bg-white border border-sky-100 px-3.5 py-2 rounded-full text-xs font-semibold text-slate-700">
          <ShieldCheck className="w-4 h-4 text-sky-700" /> Taxes &amp; Insured Delivery Included
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleCheckoutSubmit} className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-lg text-slate-900">1. Shipping Details</h2>
              <Link href="/login" className="text-xs font-semibold text-sky-700 hover:underline">
                Sign in for saved address →
              </Link>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {stockIssues.length > 0 && (
              <div className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-2">
                <p className="font-bold">Live Stock Adjustment Needed:</p>
                {stockIssues.map((iss) => (
                  <div key={iss.id} className="flex items-center justify-between gap-2">
                    <span>
                      {iss.name}: {iss.requested} in cart, only {iss.available} available
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(iss.id, iss.available)}
                      className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-bold cursor-pointer"
                    >
                      Set to {iss.available}
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={nameId} className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  id={nameId}
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Patient / Receiver Full Name"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <div>
                <label htmlFor={mobileId} className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number (WhatsApp) *
                </label>
                <input
                  id={mobileId}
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
              <label htmlFor={addressId} className="block text-xs font-semibold text-slate-700 mb-1.5">
                Complete Street Address *
              </label>
              <textarea
                id={addressId}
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
                <label htmlFor={pinId} className="block text-xs font-semibold text-slate-700 mb-1.5">
                  6-Digit PIN Code *
                </label>
                <input
                  id={pinId}
                  type="text"
                  required
                  maxLength={6}
                  inputMode="numeric"
                  value={pincode}
                  onChange={(e) => {
                    const nextPin = e.target.value.replace(/\D/g, '');
                    setPincode(nextPin);
                    if (nextPin.length === 6 && !cityState.trim()) {
                      const q = evaluatePincodeDelivery(nextPin, hasColdChain);
                      if (q.serviceable && q.regionLabel) {
                        setCityState(q.regionLabel);
                      }
                    }
                  }}
                  placeholder="e.g. 500034"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm font-mono text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <div>
                <label htmlFor={cityId} className="block text-xs font-semibold text-slate-700 mb-1.5">
                  City &amp; State *
                </label>
                <input
                  id={cityId}
                  type="text"
                  required
                  value={cityState}
                  onChange={(e) => setCityState(e.target.value)}
                  placeholder="Enter City & State"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <div>
                <label htmlFor={emailId} className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email (Optional)
                </label>
                <input
                  id={emailId}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="For GST receipt copy"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
            </div>

            {deliveryQuote && !deliveryQuote.serviceable && (
              <div className="text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p>{deliveryQuote.error}</p>
                  <p className="text-[11px] font-normal mt-0.5">{deliveryQuote.thermalNote}</p>
                </div>
              </div>
            )}

            {cityPinConflict && (
              <div className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-xl px-3.5 py-2.5 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>{cityPinConflict}</span>
              </div>
            )}

            {deliveryQuote && deliveryQuote.serviceable && !cityPinConflict && (
              <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 space-y-0.5">
                <p className="flex items-center gap-2">
                  <Truck className="w-4 h-4 shrink-0" />
                  <span>
                    PIN {deliveryQuote.pincode} ({deliveryQuote.regionLabel}): {deliveryQuote.etaLabel}
                  </span>
                </p>
                <p className="text-[11px] font-medium pl-6">
                  {deliveryQuote.dispatchWindow} · {deliveryQuote.thermalNote}
                </p>
              </div>
            )}

            {hasRxItems && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2.5">
                <p className="text-xs font-bold text-amber-950">
                  Schedule H Prescription Verification (Pharmacist sign-off required before packing/dispatch)
                </p>
                <div className="grid sm:grid-cols-12 gap-2.5 items-end">
                  <div className="sm:col-span-7">
                    <label htmlFor={rxNoteId} className="block text-[11px] font-semibold text-amber-900 mb-1">
                      Prescribing Doctor / Clinic Name
                    </label>
                    <input
                      id={rxNoteId}
                      type="text"
                      value={rxNote}
                      onChange={(e) => setRxNote(e.target.value)}
                      placeholder="Doctor & Clinic Name"
                      className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-sky-500"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="w-full py-2 px-3 rounded-lg bg-white border border-amber-300 text-amber-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-amber-100/50">
                      <Upload className="w-3.5 h-3.5" />
                      <span className="truncate">{rxFileName || 'Upload Rx Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        aria-label="Upload prescription photo"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const dataUrl = await compressPrescriptionImage(file);
                          setRxAttachment(dataUrl);
                          setRxFileName(file.name);
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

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
                    ? 'border-sky-700 bg-sky-50/70 ring-1 ring-sky-700'
                    : 'border-sky-100 bg-white hover:border-sky-300'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                  <CreditCard className="w-4 h-4 text-sky-700" /> Pay Online (UPI / Cards)
                </div>
                <p className="text-xs text-slate-600 mt-1">GPay, PhonePe, Paytm, Cards &amp; NetBanking</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentChoice('cod');
                  setUpiModeShown(null);
                }}
                className={`p-4 rounded-2xl border text-left cursor-pointer ${
                  paymentChoice === 'cod'
                    ? 'border-sky-700 bg-sky-50/70 ring-1 ring-sky-700'
                    : 'border-sky-100 bg-white hover:border-sky-300'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                  <Wallet className="w-4 h-4 text-amber-700" /> Pay on Delivery (COD)
                </div>
                <p className="text-xs text-slate-600 mt-1">Pay cash or UPI when parcel reaches you</p>
              </button>
            </div>

            {upiModeShown ? (
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-mono font-bold uppercase text-sky-800">Direct UPI Transfer</p>
                    <p className="font-display font-extrabold text-xl text-slate-900">
                      Pay ₹{upiModeShown.amountInr.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <Smartphone className="w-7 h-7 text-sky-700" />
                </div>

                <div className="bg-white border border-sky-100 rounded-xl p-3.5 text-xs space-y-2">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-slate-600">UPI ID:</span>
                    <span className="font-mono font-bold text-slate-900">{upiModeShown.upiId}</span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-slate-600">Order Ref:</span>
                    <span className="font-mono font-semibold text-slate-700">{upiModeShown.receipt}</span>
                  </div>
                  <a
                    href={upiPayUri}
                    className="block w-full text-center bg-sky-700 hover:bg-sky-800 text-white py-2.5 rounded-xl font-bold mt-2"
                  >
                    Open UPI App to Pay ₹{upiModeShown.amountInr.toLocaleString('en-IN')}
                  </a>
                </div>

                <div>
                  <label htmlFor={utrId} className="block text-xs font-semibold text-slate-700 mb-1">
                    UPI Transaction ID / UTR (Optional)
                  </label>
                  <input
                    id={utrId}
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
                  className="w-full py-3.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm cursor-pointer"
                >
                  {submitting ? 'Confirming Order...' : 'Complete Order & Dispatch'}
                </button>
              </div>
            ) : (
              <button
                type="submit"
                disabled={submitting || stockIssues.length > 0}
                className="w-full py-4 rounded-full bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white font-bold text-sm sm:text-base shadow-lg shadow-sky-700/20 cursor-pointer"
              >
                {submitting
                  ? 'Processing Order...'
                  : paymentChoice === 'online'
                  ? `Pay Now · ₹${finalPayable.toLocaleString('en-IN')}`
                  : `Place COD Order · ₹${finalPayable.toLocaleString('en-IN')}`}
              </button>
            )}
          </div>
        </form>

        {/* Right Order Summary (Matches Delivery Quote 1:1 — F04) */}
        <aside className="lg:col-span-5 bg-white border border-sky-100 rounded-3xl p-6 shadow-xs space-y-5 lg:sticky lg:top-28">
          <div className="flex items-center justify-between border-b border-sky-100 pb-3">
            <h2 className="font-display font-bold text-base text-slate-900">
              Order Summary ({totalItems} {totalItems === 1 ? 'item' : 'items'})
            </h2>
            <Link href="/marketplace" className="text-xs font-semibold text-sky-700 hover:text-amber-700">
              + Add more
            </Link>
          </div>

          <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
            {items.map(({ product, quantity }) => {
              const avail = liveStockMap[product.id] ?? product.stockQty ?? 0;
              const exceeds = quantity > avail;
              return (
                <div
                  key={product.id}
                  className={`flex items-center gap-3 rounded-2xl p-3 border ${
                    exceeds ? 'bg-amber-50/70 border-amber-300' : 'bg-sky-50/50 border-sky-100'
                  }`}
                >
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-white border border-sky-100 shrink-0 p-1">
                    <Image src={product.image} alt={product.name} fill className="object-contain" sizes="64px" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-xs sm:text-sm text-slate-900 truncate">{product.name}</h3>
                    <p className="text-[11px] text-slate-600">{product.unitLabel}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="inline-flex items-center border border-sky-200 bg-white rounded-full px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, quantity - 1)}
                          className="p-0.5 text-slate-700 cursor-pointer"
                          aria-label={`Decrease quantity for ${product.name}`}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-mono font-bold">{quantity}</span>
                        <button
                          type="button"
                          disabled={quantity >= avail}
                          onClick={() => updateQty(product.id, quantity + 1)}
                          className="p-0.5 text-slate-700 disabled:opacity-40 cursor-pointer"
                          aria-label={`Increase quantity for ${product.name}`}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        aria-label={`Remove ${product.name} from order`}
                        className="text-[11px] text-rose-700 hover:text-rose-800 inline-flex items-center gap-0.5 cursor-pointer"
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
              );
            })}
          </div>

          <div className="border-t border-sky-100 pt-4 space-y-2">
            <label htmlFor={couponId} className="block text-[11px] font-bold text-slate-700">
              Promo / Discount Code
            </label>
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-sky-700 shrink-0" />
              <input
                id={couponId}
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter promo code"
                className="flex-1 rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs font-mono uppercase outline-none focus:border-sky-500"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold cursor-pointer"
              >
                Apply
              </button>
            </div>
            {couponMsg && (
              <p
                className={`text-xs font-semibold ${
                  appliedCoupon ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {couponMsg}
              </p>
            )}
          </div>

          <div className="space-y-2 text-xs border-t border-sky-100 pt-4">
            <div className="flex justify-between text-slate-600">
              <span>Confirmed ETA</span>
              <span className="font-semibold text-slate-900 text-right max-w-[60%]">
                {activeEtaSummary}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Dispatch Window</span>
              <span className="font-medium text-sky-800 text-right max-w-[60%]">
                {activeDispatchWindow}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST &amp; Taxes</span>
              <span className="font-semibold text-emerald-700">Included</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Insured Courier</span>
              <span className="font-semibold text-emerald-700">FREE (₹0)</span>
            </div>
            {hasColdChain && (
              <div className="flex justify-between text-sky-800 font-semibold">
                <span className="inline-flex items-center gap-1">
                  <Snowflake className="w-3.5 h-3.5" /> 2°C–8°C Cold-Chain Gel Pack
                </span>
                <span>Included</span>
              </div>
            )}
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Promo ({appliedCoupon?.code})</span>
                <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="border-t border-sky-100 pt-3 flex justify-between font-bold text-slate-900 text-base">
              <span>Total Payable</span>
              <span className="font-mono text-sky-800">₹{finalPayable.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
