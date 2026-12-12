'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, ShoppingBag, Activity, Search, Heart, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const NAV_LINKS = [
  { name: 'Shop', href: '/marketplace' },
  { name: 'Savings', href: '/savings' },
  { name: 'Track', href: '/track' },
  { name: 'Nutrition', href: '/nutrition' },
  { name: 'Mind', href: '/mind' },
  { name: 'Community', href: '/community' },
  { name: 'Assist', href: '/assist' },
  { name: 'Access', href: '/access' },
] as const;

export function MarketingHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, subtotal, wishlistIds, openCart } = useCart();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/marketplace?q=${encodeURIComponent(q)}` : '/marketplace');
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-sky-100 shadow-xs">
      <div className="bg-[#0B2A4A] text-sky-100 text-[11px] font-medium py-1.5 px-4 text-center">
        Free Pan-India Shipping Included · All Taxes Paid · Dispatch Mon–Sat · Cold-Chain 2°C–8°C Insulin Supply
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="Insulin Inside home">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-sky-700 flex items-center justify-center text-white shadow-xs">
            <Activity className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 leading-none">
              Insulin Inside
            </span>
            <span className="text-[11px] font-medium text-sky-700 leading-none mt-1">
              CGM &amp; Diabetes Store
            </span>
          </div>
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
          <input
            type="text"
            aria-label="Search diabetes store"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Libre 2 Plus, iCan i6, salt, Lantus..."
            className="w-full pl-9 pr-20 py-2 rounded-full border border-sky-200 bg-sky-50/50 text-xs text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
          />
          <button
            type="submit"
            className="absolute right-1 top-1 bottom-1 px-3.5 rounded-full bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Nav */}
        <nav className="hidden xl:flex items-center gap-5" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const baseHref = link.href.split('?')[0];
            const isActive = pathname === baseHref && !link.href.includes('?');
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs font-semibold whitespace-nowrap ${
                  isActive ? 'text-sky-700' : 'text-slate-600 hover:text-sky-700'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Actions (Customer only — zero admin link) */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative h-9 w-9 rounded-full border border-sky-200 bg-white hover:bg-sky-50 text-slate-600 hover:text-rose-500 flex items-center justify-center"
          >
            <Heart className="w-4 h-4" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href="/login"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-sky-200 bg-white hover:bg-sky-50 text-xs font-semibold text-slate-700"
          >
            <User className="w-3.5 h-3.5 text-sky-600" /> Account
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-full text-xs sm:text-sm font-semibold shadow-xs cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Cart ({totalItems})</span>
            {subtotal > 0 && (
              <span className="hidden sm:inline font-mono text-sky-100 border-l border-sky-400/50 pl-2">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="xl:hidden h-9 w-9 rounded-xl border border-sky-200 bg-sky-50 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-sky-100 bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="flex md:hidden relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              aria-label="Search diabetes store on mobile"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search CGM, insulin, medicine..."
              className="w-full pl-9 pr-16 py-2 rounded-xl border border-sky-200 bg-sky-50/50 text-xs text-slate-900 outline-none"
            />
            <button
              type="submit"
              className="absolute right-1 top-1 bottom-1 px-3 rounded-lg bg-sky-700 text-white text-xs font-semibold"
            >
              Go
            </button>
          </form>

          <div className="space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-sky-50"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-sky-50"
            >
              Customer Login &amp; Order Tracker
            </Link>
            <Link
              href="/checkout"
              onClick={() => setMobileOpen(false)}
              className="block px-3.5 py-2.5 rounded-xl text-sm font-bold text-sky-700 bg-sky-50"
            >
              Checkout &amp; Pay →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
