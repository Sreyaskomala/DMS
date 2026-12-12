import Link from 'next/link';
import { Activity, AlertTriangle, Phone, ShieldCheck } from 'lucide-react';
import { CGM_PRODUCTS } from '@/lib/store-catalog';

export function SiteFooter() {
  return (
    <footer className="bg-[#081B33] text-white pt-16 pb-14 border-t border-sky-900/40">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="bg-rose-950/75 border border-rose-800/70 rounded-2xl p-4 sm:p-5 mb-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-rose-100">
          <div className="flex items-start sm:items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>Emergency Medical Guidance:</strong> For severe hypoglycemia, Diabetic
              Ketoacidosis (DKA), or loss of consciousness, call emergency medical services
              immediately.
            </span>
          </div>
          <div className="flex items-center gap-2.5 shrink-0 font-semibold">
            <a
              href="tel:108"
              className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-1.5 rounded-full"
            >
              <Phone className="w-3.5 h-3.5" /> Dial 108
            </a>
            <a
              href="tel:112"
              className="inline-flex items-center gap-1.5 bg-rose-800 hover:bg-rose-900 text-white px-3.5 py-1.5 rounded-full"
            >
              Dial 112
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <span className="font-display text-lg font-extrabold tracking-wider text-white uppercase block leading-none">
                  INSULIN INSIDE
                </span>
                <span className="font-mono text-[10px] tracking-widest text-sky-300 uppercase block mt-1">
                  India’s Dedicated Diabetes Store
                </span>
              </div>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              Dedicated direct-to-patient store for Continuous Glucose Monitors (FreeStyle Libre 2
              Plus, FreeStyle Libre, Sinocare iCan i6, Linx CGM), cold-chain insulins, and Type 1
              (TD1) &amp; Type 2 diabetes medicines across India.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="w-4 h-4" /> All Taxes Included · 4–5 Working Day Delivery
            </div>
          </div>

          <div>
            <h4 className="font-bold text-xs uppercase tracking-[0.18em] text-sky-300 mb-4">
              CGM Sensors Online
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {CGM_PRODUCTS.map((p) => (
                <li key={p.id}>
                  <Link href={`/products/${p.id}`} className="hover:text-amber-300">
                    {p.name} (₹{p.price.toLocaleString('en-IN')})
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-xs uppercase tracking-[0.18em] text-sky-300 mb-4">
              Support Ecosystem &amp; Tools
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/savings" className="hover:text-amber-300">
                  Reduce Diabetes Expenses &amp; Chemists
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-amber-300">
                  Inside Track (CGM &amp; Glucose Diary)
                </Link>
              </li>
              <li>
                <Link href="/nutrition" className="hover:text-amber-300">
                  Indian Food &amp; Carb Database
                </Link>
              </li>
              <li>
                <Link href="/mind" className="hover:text-amber-300">
                  Inside Mind (Burnout &amp; Peer Support)
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-amber-300">
                  Community Circles &amp; Buddy Program
                </Link>
              </li>
              <li>
                <Link href="/assist" className="hover:text-amber-300">
                  Inside Assist (Sensor Replacement)
                </Link>
              </li>
              <li>
                <Link href="/access" className="hover:text-amber-300">
                  Govt Schemes &amp; Jan Aushadhi Aid
                </Link>
              </li>
              <li>
                <Link href="/foundation" className="hover:text-amber-300">
                  Inside Foundation (Sponsor a Life)
                </Link>
              </li>
              <li>
                <Link href="/kids" className="hover:text-amber-300">
                  Inside Kids (School &amp; Parent Support)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-xs uppercase tracking-[0.18em] text-sky-300 mb-4">
              Shop, Care &amp; Policies
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/marketplace" className="hover:text-amber-300">
                  Full CGM &amp; Medicine Catalog
                </Link>
              </li>
              <li>
                <Link href="/diabetes/type-1" className="hover:text-amber-300">
                  Type 1 (T1D / TD1) &amp; Type 2 Hubs
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-amber-300">
                  Customer Account &amp; Order Tracker
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-amber-300">
                  Customer Care &amp; Rx Help
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-amber-300">
                  Cold-Chain Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-amber-300">
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-amber-300">
                  Privacy Policy &amp; Terms
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-amber-300">
                  About Insulin Inside
                </Link>
              </li>
              <li className="font-mono text-xs text-sky-300 pt-1">support@insulininside.org</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-sky-900/60 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Insulin Inside. Dedicated Diabetes Care E-Commerce India.</p>
          <p>Authentic Sealed Batches · No Hidden Charges · All-India Delivery</p>
        </div>
      </div>
    </footer>
  );
}
