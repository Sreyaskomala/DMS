'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, MapPin, MessageSquare, Package, RefreshCw } from 'lucide-react';
import type { StoreProduct } from '@/lib/store-catalog';
import type { StoreOrderRecord, SupportTicketRecord } from '@/lib/inventory-store';
import { useCart } from '@/context/CartContext';

interface SafeCustomer {
  id: string;
  name: string;
  mobile: string;
  email: string;
  savedAddress: string;
  cityState: string;
  pincode: string;
}

export function CustomerAccountView({
  customer: initialCustomer,
  orders,
  tickets,
  liveProducts,
}: {
  customer: SafeCustomer;
  orders: StoreOrderRecord[];
  tickets: SupportTicketRecord[];
  liveProducts: StoreProduct[];
}) {
  const router = useRouter();
  const { addItem, openCart } = useCart();

  const [savedAddress, setSavedAddress] = useState(initialCustomer.savedAddress || '');
  const [cityState, setCityState] = useState(initialCustomer.cityState || 'Hyderabad, Telangana');
  const [pincode, setPincode] = useState(initialCustomer.pincode || '');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice('');
    try {
      const res = await fetch('/api/customer/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ savedAddress, cityState, pincode }),
      });
      if (res.ok) setSavedNotice('Shipping address saved.');
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = (ord: StoreOrderRecord) => {
    for (const item of ord.items) {
      const prod = liveProducts.find((p) => p.id === item.id);
      if (prod && prod.stockQty > 0) {
        addItem(prod, Math.min(item.quantity, prod.stockQty), false);
      }
    }
    openCart();
  };

  const handleLogout = async () => {
    await fetch('/api/customer/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 py-10 max-w-6xl space-y-8">
      {/* Header */}
      <header className="bg-white border border-sky-100 rounded-3xl p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono font-bold text-sky-700">CUSTOMER ACCOUNT</p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 mt-0.5">
            Welcome, {initialCustomer.name}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {initialCustomer.email} · +91 {initialCustomer.mobile}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/marketplace"
            className="px-5 py-2.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
          >
            Shop Medicines
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2.5 rounded-full border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Saved Shipping Address */}
        <form
          onSubmit={handleSaveAddress}
          className="lg:col-span-4 bg-white border border-sky-100 rounded-3xl p-6 shadow-xs space-y-4"
        >
          <h2 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-sky-600" /> Default Address
          </h2>

          {savedNotice && (
            <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              {savedNotice}
            </p>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address</label>
            <textarea
              rows={2}
              value={savedAddress}
              onChange={(e) => setSavedAddress(e.target.value)}
              placeholder="House No, Street, Landmark"
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">City &amp; State</label>
            <input
              type="text"
              value={cityState}
              onChange={(e) => setCityState(e.target.value)}
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm outline-none focus:border-sky-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">6-Digit PIN Code</label>
            <input
              type="text"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
              placeholder="500034"
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm font-mono outline-none focus:border-sky-500 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Default Address'}
          </button>
        </form>

        {/* Orders + Support Tickets */}
        <div className="lg:col-span-8 space-y-6">
          {/* My Orders */}
          <section className="bg-white border border-sky-100 rounded-3xl p-6 shadow-xs space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-sky-600" /> My Orders ({orders.length})
            </h2>

            {orders.length === 0 ? (
              <div className="bg-sky-50/50 border border-sky-100 rounded-2xl p-6 text-center text-xs text-slate-600 space-y-2">
                <p>You haven&apos;t placed an order under this account yet.</p>
                <Link href="/marketplace" className="text-sky-700 font-bold underline">
                  Browse CGMs &amp; Insulins →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.orderId}
                    className="border border-sky-100 bg-sky-50/40 rounded-2xl p-4 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-slate-900">{ord.orderId}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-sky-200 font-bold text-sky-800">
                          {ord.fulfillmentStatus}
                        </span>
                      </div>
                      <span className="font-mono font-extrabold text-sm text-slate-900">
                        ₹{ord.totalAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-slate-600">
                      {ord.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-slate-500">
                        {ord.paymentMethod} · {ord.cityState} ({ord.pincode})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleReorder(ord)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" /> Reorder Items
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* My Customer Care Tickets */}
          <section className="bg-white border border-sky-100 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-sky-600" /> Customer Care Tickets ({tickets.length})
              </h2>
              <Link href="/contact" className="text-xs font-bold text-sky-700 hover:text-amber-600">
                + New Support Query
              </Link>
            </div>

            {tickets.length === 0 ? (
              <p className="text-xs text-slate-500">No support inquiries raised yet.</p>
            ) : (
              <div className="space-y-3">
                {tickets.map((t) => (
                  <div key={t.ticketId} className="border border-sky-100 rounded-2xl p-4 text-xs space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-bold text-slate-900">{t.ticketId}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 font-bold text-sky-800">
                        {t.status}
                      </span>
                    </div>
                    <p className="font-semibold text-slate-800">{t.subject}</p>
                    <p className="text-slate-600">{t.message}</p>
                    {t.adminReply && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-emerald-900 mt-1">
                        <strong>Support Response:</strong> {t.adminReply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
