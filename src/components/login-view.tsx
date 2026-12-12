'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, PackageSearch, ShieldAlert, ArrowRight, Activity } from 'lucide-react';

interface LookupOrder {
  orderId: string;
  customerName: string;
  cityState: string;
  pincode: string;
  paymentMethod: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  totalAmount: number;
  createdAt: string;
  items: { id: string; name: string; quantity: number; lineTotal: number }[];
}

export function LoginView() {
  const router = useRouter();
  const [tab, setTab] = useState<'admin' | 'order'>('admin');
  const [configured, setConfigured] = useState<boolean>(true);
  const [email, setEmail] = useState('admin@insulininside.org');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Customer order lookup
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupOrders, setLookupOrders] = useState<LookupOrder[] | null>(null);

  useEffect(() => {
    fetch('/api/auth/login')
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated) {
          router.replace('/admin');
        }
        setConfigured(Boolean(d.configured));
      })
      .catch(() => {});
  }, [router]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Login failed. Check credentials.');
      } else {
        router.push('/admin');
        router.refresh();
      }
    } catch {
      setErrorMsg('Network error during sign-in.');
    } finally {
      setLoading(false);
    }
  };

  const handleOrderLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lookupQuery.trim().length < 4) return;
    setLookupLoading(true);
    try {
      const res = await fetch(`/api/orders/lookup?q=${encodeURIComponent(lookupQuery.trim())}`);
      const data = await res.json();
      setLookupOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch {
      setLookupOrders([]);
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-sky-100 rounded-3xl p-6 sm:p-8 shadow-lg shadow-sky-900/5 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-sky-600 text-white flex items-center justify-center mx-auto shadow-xs">
            <Activity className="w-6 h-6" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900">
            Insulin Inside Portal
          </h1>
          <p className="text-xs text-slate-500">
            Store inventory management &amp; patient order tracking
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 bg-sky-50 border border-sky-100 p-1 rounded-2xl text-xs font-bold">
          <button
            type="button"
            onClick={() => setTab('admin')}
            className={`py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'admin' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Lock className="w-3.5 h-3.5" /> Store Admin
          </button>
          <button
            type="button"
            onClick={() => setTab('order')}
            className={`py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'order' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <PackageSearch className="w-3.5 h-3.5" /> Track Order
          </button>
        </div>

        {tab === 'admin' ? (
          <form onSubmit={handleAdminLogin} className="space-y-4">
            {!configured && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Admin Setup Needed:</strong> Add{' '}
                  <code className="font-mono bg-white px-1 py-0.5 rounded">ADMIN_PASSWORD</code> (and
                  optional <code className="font-mono bg-white px-1 py-0.5 rounded">ADMIN_EMAIL</code>)
                  in Vercel Environment Variables to activate Admin sign-in.
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@insulininside.org"
                className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign In to Admin Portal'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <form onSubmit={handleOrderLookup} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Order ID or 10-Digit Mobile Number
                </label>
                <input
                  type="text"
                  required
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="e.g. II-514544-197 or 9849012345"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm font-mono text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={lookupLoading}
                className="w-full py-3 rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer"
              >
                {lookupLoading ? 'Searching...' : 'Check Order Status'}
              </button>
            </form>

            {lookupOrders && lookupOrders.length === 0 && (
              <div className="text-xs text-slate-600 bg-sky-50 border border-sky-100 rounded-2xl p-4 text-center">
                No recent order found for &ldquo;{lookupQuery}&rdquo;. Need help? Message dispatch on{' '}
                <Link href="/contact" className="text-sky-700 font-bold underline">
                  Contact Support
                </Link>
                .
              </div>
            )}

            {lookupOrders && lookupOrders.length > 0 && (
              <div className="space-y-3">
                {lookupOrders.map((ord) => (
                  <div
                    key={ord.orderId}
                    className="bg-sky-50/60 border border-sky-100 rounded-2xl p-4 text-xs space-y-2"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-bold text-slate-900">{ord.orderId}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-sky-200 font-bold text-sky-700">
                        {ord.fulfillmentStatus}
                      </span>
                    </div>
                    <p className="text-slate-600">
                      {ord.cityState} – {ord.pincode} · Total: ₹{ord.totalAmount.toLocaleString('en-IN')}
                    </p>
                    <p className="text-slate-500">{ord.paymentMethod}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="pt-3 border-t border-sky-100 text-center text-xs text-slate-500">
          <Link href="/" className="text-sky-700 hover:text-amber-600 font-semibold">
            ← Return to Insulin Inside Store
          </Link>
        </div>
      </div>
    </div>
  );
}
