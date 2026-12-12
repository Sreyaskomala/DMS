import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, HeartPulse } from 'lucide-react';
import { ALL_STORE_PRODUCTS, SITE_URL } from '@/lib/store-catalog';
import { ProductCard } from '@/components/product-card';

export const metadata: Metadata = {
  title: 'Type 1 Diabetes (T1D / TD1) Store — CGMs, Insulins, Coolers & Rescue Kits',
  description:
    'India’s dedicated Type 1 Diabetes (T1D / TD1) online store. Buy FreeStyle Libre 2 Plus, Sinocare iCan i6, Linx CGM, Lantus, Tresiba, Fiasp, NovoRapid, Humalog, Glucagon & coolers across India.',
  keywords: [
    'type 1 diabetes India',
    'TD1 supplies India',
    'T1D CGM sensor India',
    'FreeStyle Libre 2 Plus type 1 diabetes',
    'Fiasp NovoRapid Tresiba Lantus T1D India',
    'Glucagon emergency kit India',
  ],
  alternates: { canonical: `${SITE_URL}/diabetes/type-1` },
};

const T1D_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Type 1 Diabetes (TD1)', item: `${SITE_URL}/diabetes/type-1` },
  ],
};

export default function Type1DiabetesPage() {
  const t1dProducts = ALL_STORE_PRODUCTS.filter(
    (p) => p.target === 'Type 1 (T1D / TD1)' || p.target === 'Both T1D & T2D'
  );

  return (
    <div className="min-h-screen pt-12 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(T1D_SCHEMA) }}
      />

      <div className="container mx-auto px-4 sm:px-6 space-y-14">
        <header className="max-w-4xl space-y-5">
          <div className="inline-flex items-center gap-2 bg-white border border-sky-200 px-4 py-1.5 rounded-full text-xs font-semibold text-sky-900 shadow-xs">
            <HeartPulse className="w-4 h-4 text-sky-600" />
            Dedicated Type 1 Diabetes (T1D / TD1) Store · India
          </div>
          <h1
            className="font-display font-extrabold text-slate-900 leading-[1.08]"
            style={{ fontSize: 'clamp(2.2rem, 4vw, 3.5rem)' }}
          >
            Type 1 Diabetes <span className="text-sky-600">(TD1)</span> CGMs, Insulin &amp; Emergency Kits
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed max-w-3xl">
            Every Type 1 diabetes warrior deserves uninterrupted access to real-time high/low glucose
            alarms, basal &amp; bolus insulins kept strictly at 2°C–8°C, sterile 4mm needles, FRIO /
            Godrej travel coolers, and Glucagon hypo rescue kits.
          </p>
          <div className="flex flex-wrap gap-3">
            {[
              'Real-Time CGM Bluetooth Alarms',
              '2°C–8°C Cold-Chain Insulin Transit',
              '4–5 Day Pan-India Shipping (All Taxes Included)',
            ].map((point) => (
              <span
                key={point}
                className="inline-flex items-center gap-1.5 bg-white border border-sky-100 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-700"
              >
                <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
                {point}
              </span>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {t1dProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="bg-sky-50 border border-sky-200 rounded-3xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-display font-bold text-slate-900 text-xl">
              Looking for Type 2 Diabetes Oral Medicines or Premix Insulins?
            </h2>
            <p className="text-slate-600 text-sm mt-1">
              Explore Rybelsus, Jardiance, Forxiga, Ryzodeg, and flash CGM options in our Type 2 hub.
            </p>
          </div>
          <Link
            href="/diabetes/type-2"
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-full text-sm font-semibold whitespace-nowrap self-start sm:self-auto"
          >
            Go to Type 2 Store <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
