'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ShoppingBag, Activity } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const NAV_LINKS = [
  { name: 'Shop All', href: '/marketplace' },
  { name: 'Type 1 (TD1)', href: '/diabetes/type-1' },
  { name: 'Type 2 Care', href: '/diabetes/type-2' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
] as const;

export function MarketingHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { totalItems, openCart } = useCart();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sky-100 py-3.5 shadow-sm shadow-sky-900/5">
      <div className="container mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3" aria-label="Insulin Inside home">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 via-sky-600 to-amber-500 flex items-center justify-center text-white shadow-sm shadow-sky-500/20">
            <Activity className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 leading-none">
                Insulin Inside
              </span>
              <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full hidden sm:inline-block">
                Diabetes Store
              </span>
            </div>
            <span className="font-mono text-[11px] tracking-wider text-slate-500 leading-none mt-1 hidden sm:block">
              CGM · INSULIN · T1D / TD1 · T2D
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href || pathname?.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold pb-0.5 border-b-2 ${
                  isActive
                    ? 'text-sky-700 border-sky-600'
                    : 'text-slate-600 border-transparent hover:text-sky-700 hover:border-amber-400'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openCart}
            className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-full text-xs sm:text-sm font-semibold shadow-sm shadow-sky-600/20 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Cart ({totalItems})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="lg:hidden h-9 w-9 rounded-xl border border-sky-200 bg-sky-50 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-sky-100 bg-white px-4 py-4 space-y-2">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                pathname === link.href
                  ? 'bg-sky-50 text-sky-700'
                  : 'text-slate-700 hover:bg-sky-50'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
