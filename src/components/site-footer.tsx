import Link from 'next/link';
import { Activity, AlertTriangle, Phone, ShieldCheck } from 'lucide-react';
import { CGM_PRODUCTS } from '@/lib/store-catalog';

export function SiteFooter() {
  return (
    <footer className="bg-[#081B33] text-white pt-16 pb-14 border-t border-sky-900/40">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Emergency Medical Banner */}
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
          {/* Brand Column */}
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

          {/* CGM Sensors */}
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

          {/* Diabetes Therapy Hubs */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-[0.18em] text-sky-300 mb-4">
              Diabetes Care Store
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/marketplace" className="hover:text-amber-300">
                  Full CGM &amp; Medicine Catalog
                </Link>
              </li>
              <li>
                <Link href="/diabetes/type-1" className="hover:text-amber-300">
                  Type 1 Diabetes (T1D / TD1) Hub
                </Link>
              </li>
              <li>
                <Link href="/diabetes/type-2" className="hover:text-amber-300">
                  Type 2 Diabetes (T2D) Hub
                </Link>
              </li>
              <li>
                <Link href="/marketplace?category=Insulins" className="hover:text-amber-300">
                  Cold-Chain Insulins (2°C–8°C)
                </Link>
              </li>
              <li>
                <Link
                  href="/marketplace?category=Insulin+Coolers+%26+Hypo+Care"
                  className="hover:text-amber-300"
                >
                  Insulin Coolers &amp; Glucagon
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Dispatch */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-[0.18em] text-sky-300 mb-4">
              Dispatch &amp; Support
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/about" className="hover:text-amber-300">
                  About Insulin Inside
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-amber-300">
                  Order &amp; Prescription Help
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-amber-300">
                  Login · Order Tracker · Admin
                </Link>
              </li>
              <li className="text-slate-400 text-xs pt-1">
                Priority Dispatch: Hyderabad (Telangana), Vizag &amp; Vijayawada (AP), &amp; All India
              </li>
              <li className="font-mono text-xs text-sky-300">support@insulininside.org</li>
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
