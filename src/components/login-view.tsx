'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Activity, ArrowRight, LogIn, PackageSearch, UserPlus } from 'lucide-react';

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

interface LookupTicket {
  ticketId: string;
  subject: string;
  status: string;
  adminReply: string;
  createdAt: string;
}

export function LoginView() {
  const router = useRouter();
  const [tab, setTab] = useState<'signin' | 'register' | 'track'>('signin');

  // Sign In state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Guest Order / Ticket Tracker state
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<{
    orders: LookupOrder[];
    tickets: LookupTicket[];
  } | null>(null);

  useEffect(() => {
    fetch('/api/customer/me')
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated) {
          router.replace('/account');
        }
      })
      .catch(() => {});
  }, [router]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/customer/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Could not sign in.');
      } else {
        router.push('/account');
        router.refresh();
      }
    } catch {
      setErrorMsg('Network error signing in.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/customer/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName.trim(),
          mobile: regMobile.trim(),
          email: regEmail.trim(),
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Could not create account.');
      } else {
        router.push('/account');
        router.refresh();
      }
    } catch {
      setErrorMsg('Network error creating account.');
    } finally {
      setLoading(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lookupQuery.trim().length < 4) return;
    setLookupLoading(true);
    try {
      const res = await fetch(`/api/orders/lookup?q=${encodeURIComponent(lookupQuery.trim())}`);
      const data = await res.json();
      setLookupResult({
        orders: Array.isArray(data.orders) ? data.orders : [],
        tickets: Array.isArray(data.tickets) ? data.tickets : [],
      });
    } catch {
      setLookupResult({ orders: [], tickets: [] });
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
            My Account &amp; Order Tracker
          </h1>
          <p className="text-xs text-slate-500">
            Sign in for 1-click reorders, saved addresses, or track an existing parcel
          </p>
        </div>

        {/* 3 Customer Tabs — Zero Admin Reference */}
        <div className="grid grid-cols-3 bg-sky-50 border border-sky-100 p-1 rounded-2xl text-[11px] font-bold">
          <button
            type="button"
            onClick={() => {
              setErrorMsg('');
              setTab('signin');
            }}
            className={`py-2.5 rounded-xl flex items-center justify-center gap-1 cursor-pointer ${
              tab === 'signin' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" /> Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setErrorMsg('');
              setTab('register');
            }}
            className={`py-2.5 rounded-xl flex items-center justify-center gap-1 cursor-pointer ${
              tab === 'register' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> Register
          </button>
          <button
            type="button"
            onClick={() => {
              setErrorMsg('');
              setTab('track');
            }}
            className={`py-2.5 rounded-xl flex items-center justify-center gap-1 cursor-pointer ${
              tab === 'track' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <PackageSearch className="w-3.5 h-3.5" /> Track
          </button>
        </div>

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {errorMsg}
          </div>
        )}

        {tab === 'signin' && (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email or 10-Digit Mobile
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or 9849012345"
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
                placeholder="Enter password"
                className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Patient / Buyer Name"
                className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile *</label>
                <input
                  type="tel"
                  required
                  value={regMobile}
                  onChange={(e) => setRegMobile(e.target.value)}
                  placeholder="10-digit number"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2.5 text-sm font-mono outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password (min 6 chars) *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Choose a password"
                className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-sm cursor-pointer"
            >
              {loading ? 'Creating Account...' : 'Create Customer Account'}
            </button>
          </form>
        )}

        {tab === 'track' && (
          <div className="space-y-4">
            <form onSubmit={handleLookup} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Order ID, Support Ticket ID, or Mobile Number
                </label>
                <input
                  type="text"
                  required
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="e.g. II-514544-197, TKT-..., or 9849012345"
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm font-mono text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={lookupLoading}
                className="w-full py-3 rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer"
              >
                {lookupLoading ? 'Checking...' : 'Track Status'}
              </button>
            </form>

            {lookupResult &&
              lookupResult.orders.length === 0 &&
              lookupResult.tickets.length === 0 && (
                <div className="text-xs text-slate-600 bg-sky-50 border border-sky-100 rounded-2xl p-4 text-center">
                  No matching order or support ticket found for &ldquo;{lookupQuery}&rdquo;. Need assistance?{' '}
                  <Link href="/contact" className="text-sky-700 font-bold underline">
                    Customer Care
                  </Link>
                  .
                </div>
              )}

            {lookupResult && lookupResult.orders.length > 0 && (
              <div className="space-y-2.5">
                {lookupResult.orders.map((ord) => (
                  <div
                    key={ord.orderId}
                    className="bg-sky-50/60 border border-sky-100 rounded-2xl p-4 text-xs space-y-1.5"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-bold text-slate-900">{ord.orderId}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-sky-200 font-bold text-sky-700">
                        {ord.fulfillmentStatus}
                      </span>
                    </div>
                    <p className="text-slate-600">
                      {ord.cityState} – {ord.pincode} · ₹{ord.totalAmount.toLocaleString('en-IN')}
                    </p>
                    <p className="text-slate-500">
                      {ord.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {lookupResult && lookupResult.tickets.length > 0 && (
              <div className="space-y-2.5">
                {lookupResult.tickets.map((t) => (
                  <div
                    key={t.ticketId}
                    className="bg-amber-50/60 border border-amber-200 rounded-2xl p-4 text-xs space-y-1"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-bold text-slate-900">{t.ticketId}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-amber-300 font-bold text-amber-800">
                        {t.status}
                      </span>
                    </div>
                    <p className="font-semibold text-slate-800">{t.subject}</p>
                    {t.adminReply && (
                      <p className="text-slate-700 bg-white rounded-lg p-2 border border-amber-100 mt-1">
                        Reply: {t.adminReply}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="pt-3 border-t border-sky-100 text-center text-xs text-slate-500">
          <Link href="/" className="text-sky-700 hover:text-amber-600 font-semibold">
            ← Return to Diabetes Store
          </Link>
        </div>
      </div>
    </div>
  );
}
