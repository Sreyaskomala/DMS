import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Pill } from 'lucide-react';
import { ALL_STORE_PRODUCTS, SITE_URL } from '@/lib/store-catalog';
import { ProductCard } from '@/components/product-card';

export const metadata: Metadata = {
  title: 'Type 2 Diabetes (T2D) Store — CGMs, Oral Medications & Basal Insulins',
  description:
    'Order Type 2 Diabetes treatments online across India: Rybelsus 7mg (Oral GLP-1), Jardiance 10mg, Forxiga, Glycomet-GP, Ryzodeg, Toujeo, Lantus & FreeStyle Libre 14-day CGM sensors.',
  keywords: [
    'type 2 diabetes medicine India',
    'Rybelsus 7mg online India',
    'Jardiance Forxiga price India',
    'FreeStyle Libre Type 2 diabetes',
    'order diabetes medicine Hyderabad Vizag India',
  ],
  alternates: { canonical: `${SITE_URL}/diabetes/type-2` },
};

const T2D_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Type 2 Diabetes', item: `${SITE_URL}/diabetes/type-2` },
  ],
};

export default function Type2DiabetesPage() {
  const t2dProducts = ALL_STORE_PRODUCTS.filter(
    (p) => p.target === 'Type 2 (T2D)' || p.target === 'Both T1D & T2D'
  );

  return (
    <div className="min-h-screen pt-12 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(T2D_SCHEMA) }}
      />

      <div className="container mx-auto px-4 sm:px-6 space-y-14">
        <header className="max-w-4xl space-y-5">
          <div className="inline-flex items-center gap-2 bg-white border border-amber-200 px-4 py-1.5 rounded-full text-xs font-semibold text-amber-800 shadow-xs">
            <Pill className="w-4 h-4 text-amber-500" />
            Dedicated Type 2 Diabetes (T2D) Store · India
          </div>
          <h1
            className="font-display font-extrabold text-slate-900 leading-[1.08]"
            style={{ fontSize: 'clamp(2.2rem, 4vw, 3.5rem)' }}
          >
            Type 2 Diabetes Medications, <span className="text-amber-600">GLP-1 / SGLT2</span> &amp; CGMs
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed max-w-3xl">
            Take control of fasting glucose, post-meal Indian carb spikes, and cardio-renal health
            with 14–15 day CGMs alongside genuine oral Type 2 medications and basal/premix insulins
            shipped nationwide in 4–5 working days.
          </p>
          <div className="flex flex-wrap gap-3">
            {[
              'CGM Post-Meal Spike Insights',
              'Rybelsus · Jardiance · Forxiga · Metformin',
              'All-Inclusive Pricing · 4–5 Days Pan-India Delivery',
            ].map((point) => (
              <span
                key={point}
                className="inline-flex items-center gap-1.5 bg-white border border-sky-100 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-700"
              >
                <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                {point}
              </span>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {t2dProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="bg-sky-50 border border-sky-200 rounded-3xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-display font-bold text-slate-900 text-xl">
              Managing Type 1 Diabetes (T1D / TD1)?
            </h2>
            <p className="text-slate-600 text-sm mt-1">
              Browse real-time alerting CGMs, ultra-rapid bolus insulins, Glucagon, and coolers.
            </p>
          </div>
          <Link
            href="/diabetes/type-1"
            className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-6 py-3 rounded-full text-sm font-semibold whitespace-nowrap self-start sm:self-auto"
          >
            Go to Type 1 (TD1) Store <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
