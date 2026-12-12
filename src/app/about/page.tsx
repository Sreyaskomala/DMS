import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MapPin, ShieldCheck, Snowflake, Truck } from 'lucide-react';
import { ALL_STORE_PRODUCTS, SITE_URL } from '@/lib/store-catalog';

export const metadata: Metadata = {
  title: 'About Insulin Inside — India’s Dedicated Diabetes Care & CGM Ecosystem',
  description:
    'Learn how Insulin Inside combines transparent CGM & insulin supply (21 verified products across sensors, cold-chain insulins, oral meds, needles & coolers) with patient-led support across India.',
  alternates: { canonical: `${SITE_URL}/about` },
};

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'All-Inclusive Transparent Pricing',
    desc: 'Every price listed covers GST and insured courier dispatch across India with zero hidden fees at checkout.',
  },
  {
    icon: Snowflake,
    title: 'Cold-Chain 2°C–8°C Integrity',
    desc: 'Biologic insulins (Lantus, Tresiba, Toujeo, NovoRapid, Fiasp, Humalog, Ryzodeg) ship under thermal gel insulation with Schedule H pharmacist verification before dispatch.',
  },
  {
    icon: Truck,
    title: 'Fast Hyderabad, AP & Pan-India Dispatch',
    desc: '1–2 working day express lane for Telangana & Andhra Pradesh PINs and 4–5 working days nationwide (Mon–Sat dispatch before 3 PM IST cutoff).',
  },
] as const;

export default function AboutPage() {
  const productCount = ALL_STORE_PRODUCTS.length;

  return (
    <div className="min-h-screen pt-14 pb-24">
      <div className="container mx-auto px-4 sm:px-6 max-w-5xl space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-5">
          <span className="inline-flex items-center gap-2 bg-white border border-sky-200 text-sky-800 px-4 py-1.5 rounded-full text-xs font-semibold shadow-xs">
            About Insulin Inside
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
            India’s Dedicated <span className="text-sky-700">Diabetes Store</span> &amp;{' '}
            <span className="text-amber-700">Support Ecosystem</span>
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            Built for people living with Type 1 Diabetes (T1D / TD1) and Type 2 Diabetes (T2D)—uniting{' '}
            {productCount} verified products (4 CGMs, 8 cold-chain insulins, 4 oral therapies, 2
            testing/injection essentials, and 3 cooling &amp; hypo kits) alongside free expense,
            nutrition, tracking, and peer-support tools.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {VALUES.map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.title}
                className="bg-white border border-sky-100 rounded-3xl p-7 shadow-sm space-y-3"
              >
                <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-100 text-sky-700 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-display font-bold text-slate-900 text-xl">{val.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{val.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Verified Seller & Fulfilment Hub Details (F10) */}
        <div className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="font-display font-bold text-xl text-slate-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-sky-700" /> Seller &amp; Regulatory Fulfilment Desk
          </h2>
          <div className="grid sm:grid-cols-3 gap-4 text-xs sm:text-sm text-slate-600">
            <div>
              <p className="font-bold text-slate-900">Operating Entity</p>
              <p>Insulin Inside India (Direct Supply &amp; Fulfilment Desk)</p>
            </div>
            <div>
              <p className="font-bold text-slate-900">Dispatch Hub</p>
              <p>Road No. 12, Banjara Hills, Hyderabad, Telangana 500034</p>
            </div>
            <div>
              <p className="font-bold text-slate-900">Pharmacist &amp; Customer Care</p>
              <p>
                <a href="tel:+919849012345" className="text-sky-700 font-semibold hover:underline">
                  +91 98490 12345
                </a>{' '}
                ·{' '}
                <a href="mailto:support@insulininside.org" className="text-sky-700 font-semibold hover:underline">
                  support@insulininside.org
                </a>
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-500 border-t border-sky-100 pt-3">
            Schedule H prescription medicines (8 insulin pens, 4 oral antidiabetics, and 1 emergency glucagon kit — 13 Rx SKUs total) are dispatched strictly after pharmacist verification against a valid Indian physician prescription.
          </p>
        </div>

        <div className="bg-gradient-to-br from-sky-700 via-sky-800 to-[#0B2A4A] rounded-[2rem] p-8 sm:p-12 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
              Explore Our Diabetes Store &amp; Free Ecosystem Tools
            </h2>
            <p className="text-sky-100 text-sm sm:text-base">
              Shop FreeStyle Libre 2 Plus, FreeStyle Libre 14-day, Sinocare iCan i6, Linx CGM, and
              everyday diabetes essentials—or use our Expense Reducer, Nutrition Carb Counter, and Inside Track tools free.
            </p>
          </div>
          <Link
            href="/marketplace"
            className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-7 py-3.5 rounded-full font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap self-start sm:self-auto"
          >
            Visit Diabetes Store <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
