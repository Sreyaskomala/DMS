import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Snowflake, Truck } from 'lucide-react';
import { SITE_URL } from '@/lib/store-catalog';

export const metadata: Metadata = {
  title: 'About Insulin Inside — India’s Dedicated Diabetes, Insulin & CGM Store',
  description:
    'Learn how Insulin Inside supplies genuine FreeStyle Libre, Sinocare iCan i6, Linx CGMs, cold-chain insulins, and Type 1 (TD1) & Type 2 diabetes care across India.',
  alternates: { canonical: `${SITE_URL}/about` },
};

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'All-Inclusive Transparent Pricing',
    desc: 'Every CGM price listed includes GST and Pan-India courier delivery with zero hidden checkout fees.',
  },
  {
    icon: Snowflake,
    title: 'Cold-Chain 2°C–8°C Integrity',
    desc: 'Biologic insulins (Lantus, Tresiba, NovoRapid, Fiasp, Humalog) ship under verified thermal gel insulation.',
  },
  {
    icon: Truck,
    title: '4–5 Working Days Across India',
    desc: 'Prompt Mon–Sat dispatch serving Hyderabad, Telangana, Visakhapatnam & Vijayawada (AP), and nationwide.',
  },
] as const;

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-14 pb-24">
      <div className="container mx-auto px-4 sm:px-6 max-w-5xl space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-5">
          <span className="inline-flex items-center gap-2 bg-white border border-sky-200 text-sky-700 px-4 py-1.5 rounded-full text-xs font-semibold shadow-xs">
            About Insulin Inside
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
            India’s Only Dedicated Store for <span className="text-sky-600">Diabetes</span>,{' '}
            <span className="text-amber-600">Insulin</span> &amp; CGMs
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            Built for people living with Type 1 Diabetes (T1D / TD1) and Type 2 Diabetes—making
            genuine continuous glucose sensors, cold-chain insulins, and daily diabetes therapies
            easy to order in one trustworthy place.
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
                <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-display font-bold text-slate-900 text-xl">{val.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{val.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="bg-gradient-to-br from-sky-600 via-sky-700 to-[#0B2A4A] rounded-[2rem] p-8 sm:p-12 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
              Ready to order CGMs or Insulin Refills?
            </h2>
            <p className="text-sky-100 text-sm sm:text-base">
              Shop Libre 2 Plus, FreeStyle Libre 14-day, Sinocare iCan i6, Linx CGM, and 20+
              diabetes medicines directly with Pan-India delivery.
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
