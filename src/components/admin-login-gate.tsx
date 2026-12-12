'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ShieldAlert, ArrowRight } from 'lucide-react';

export function AdminLoginGate({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState('admin@insulininside.org');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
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
        setErrorMsg(data.error || 'Invalid credentials.');
      } else {
        router.refresh();
      }
    } catch {
      setErrorMsg('Network error signing in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-sky-100 rounded-3xl p-6 sm:p-8 shadow-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-[#0B2A4A] text-white flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900">
            Admin Console Access
          </h1>
          <p className="text-xs text-slate-500">Authorized store operators only</p>
        </div>

        {!configured && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Operator Setup Required:</strong> Configure{' '}
              <code className="font-mono bg-white px-1 py-0.5 rounded">ADMIN_PASSWORD</code> in
              Vercel Environment Variables (and optional{' '}
              <code className="font-mono bg-white px-1 py-0.5 rounded">ADMIN_EMAIL</code>) to sign
              in.
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Operator Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin passcode"
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#0B2A4A] hover:bg-sky-800 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? 'Verifying...' : 'Unlock Admin Portal'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
