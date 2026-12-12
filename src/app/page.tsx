import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Snowflake,
  Truck,
  HeartPulse,
  Pill,
} from 'lucide-react';
import {
  CGM_PRODUCTS,
  DIABETES_STORE_FAQS,
  INSULIN_AND_MEDICINE_PRODUCTS,
  SITE_URL,
} from '@/lib/store-catalog';
import { ProductCard } from '@/components/product-card';

export const metadata: Metadata = {
  title: 'Insulin Inside | India’s Dedicated Store for CGMs, Insulin & Diabetes (T1D / TD1 & Type 2)',
  description:
    'India’s #1 dedicated diabetes e-commerce store. Order genuine FreeStyle Libre 2 Plus, Sinocare iCan i6, Linx CGM, FreeStyle Libre 14-day sensors, cold-chain insulins, and Type 1 (TD1) & Type 2 medications with 4–5 working day All-India delivery.',
  alternates: { canonical: SITE_URL },
};

const HOME_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'FAQPage',
      mainEntity: DIABETES_STORE_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    ...CGM_PRODUCTS.map((p) => ({
      '@type': 'Product',
      name: p.name,
      brand: { '@type': 'Brand', name: p.brand },
      description: p.description,
      sku: p.id,
      url: `${SITE_URL}/products/${p.id}`,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: p.price,
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/products/${p.id}`,
      },
    })),
  ],
};

function HeroSection() {
  return (
    <section className="relative pt-12 pb-16 lg:pt-20 lg:pb-24 overflow-hidden border-b border-sky-100">
      <div className="absolute inset-0 bg-sky-grid pointer-events-none opacity-65" aria-hidden="true" />

      <div className="container mx-auto px-4 sm:px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-6 min-w-0">
          <div className="inline-flex items-center gap-2.5 bg-white border border-sky-200 shadow-sm px-4 py-1.5 rounded-full mb-6">
            <span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />
            <span className="text-xs font-semibold text-sky-900 tracking-wide">
              India’s Dedicated Diabetes, Insulin &amp; CGM Store
            </span>
          </div>

          <h1
            className="font-display font-extrabold text-slate-900 leading-[1.08] mb-5"
            style={{ fontSize: 'clamp(2.3rem, 4.3vw, 3.7rem)' }}
          >
            Everything for{' '}
            <span className="text-sky-600">Diabetes</span>,{' '}
            <span className="text-amber-600">Insulin</span> &amp; CGMs.
          </h1>

          <p className="text-lg text-slate-600 mb-7 max-w-xl leading-relaxed">
            Built exclusively for <strong className="text-slate-900">Type 1 Diabetes (T1D / TD1)</strong>{' '}
            and <strong className="text-slate-900">Type 2 Diabetes (T2D)</strong> across India. Order
            genuine Continuous Glucose Monitors, 2°C–8°C cold-chain insulins, oral therapy, pen
            needles, and coolers at transparent prices—all taxes and 4–5 working day Pan-India
            delivery included.
          </p>

          <div className="flex flex-col sm:flex-row gap-3.5">
            <Link
              href="/marketplace?category=CGM+Sensors"
              className="bg-sky-600 hover:bg-sky-700 text-white px-7 py-3.5 rounded-full font-semibold text-sm text-center shadow-lg shadow-sky-600/20 inline-flex items-center justify-center gap-2"
            >
              Shop CGM Sensors <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/marketplace"
              className="bg-white border border-amber-300 hover:border-amber-400 hover:bg-amber-50/70 text-slate-800 px-7 py-3.5 rounded-full font-semibold text-sm text-center inline-flex items-center justify-center gap-2"
            >
              Browse All Insulins &amp; Medicines
            </Link>
          </div>

          {/* Trust Pills */}
          <div className="mt-9 pt-6 border-t border-sky-200/70">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Guaranteed Direct Supply &amp; Dispatch
            </p>
            <div className="flex flex-wrap gap-2.5">
              {[
                'All Taxes & Shipping Included',
                '4–5 Days Pan-India (Hyderabad · Vizag Express)',
                '100% Genuine Sealed Sensors',
                'Cold-Chain 2°C–8°C Insulins',
              ].map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1.5 bg-white border border-sky-100 text-slate-800 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium shadow-xs"
                >
                  <ShieldCheck className="w-4 h-4 text-sky-600 flex-shrink-0" />
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Static AVI-Style Hero Card with CGM Live Pricing */}
        <div className="lg:col-span-6 min-w-0">
          <div className="bg-white border border-sky-100 rounded-[2rem] p-3.5 shadow-[0_30px_80px_-20px_rgba(2,132,199,0.2)]">
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-sky-950">
              <Image
                src="/hero-new.png"
                alt="Insulin Inside — Continuous Glucose Monitors and Cold-Chain Insulins in India"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 48vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-sky-950/20 to-transparent" />

              <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 bg-white/95 px-3 py-1 rounded-full text-xs font-semibold text-slate-800 shadow-xs">
                  <Activity className="w-3.5 h-3.5 text-sky-600" />
                  Diabetes E-Commerce Hub
                </span>
                <span className="bg-amber-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-xs">
                  4–5 Days All India
                </span>
              </div>

              <div className="absolute bottom-3 left-4 right-4 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300 mb-0.5">
                  All-Inclusive Sensor Pricing · Zero Hidden Costs
                </p>
                <p className="text-base sm:text-lg font-bold leading-snug">
                  Type 1 (TD1) &amp; Type 2 Continuous Glucose Monitors &amp; Medicines
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3.5">
              {CGM_PRODUCTS.map((cgm, idx) => (
                <Link
                  key={cgm.id}
                  href={`/products/${cgm.id}`}
                  className="bg-sky-50/85 hover:bg-sky-100/70 border border-sky-100 rounded-xl px-3 py-3 text-center"
                >
                  <p
                    className={`font-display font-extrabold text-lg leading-none ${
                      idx % 2 === 1 ? 'text-amber-600' : 'text-sky-700'
                    }`}
                  >
                    ₹{cgm.price.toLocaleString('en-IN')}
                  </p>
                  <p className="font-mono text-[11px] font-semibold text-slate-600 mt-1.5 truncate">
                    {cgm.name.replace(' CGM Sensor', '').replace(' (14 Days)', ' 14d').replace(' (Vitatok Compatible)', '')}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="bg-transparent">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
      />

      <HeroSection />

      {/* 1. FEATURED CGM SENSORS */}
      <section className="py-20 bg-white" aria-labelledby="cgm-heading">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-1.5 rounded-full text-xs font-semibold mb-4">
                No Hidden Cost · GST &amp; All-India Shipping Included
              </span>
              <h2
                id="cgm-heading"
                className="font-display text-3xl md:text-5xl font-extrabold text-slate-900"
              >
                Continuous Glucose Monitors <span className="text-sky-600">(CGMs)</span>
              </h2>
              <p className="text-slate-600 mt-3 text-base sm:text-lg leading-relaxed">
                Same-day Mon–Sat dispatch across India. Priority delivery corridors to{' '}
                <strong>Hyderabad (Telangana)</strong>, <strong>Visakhapatnam &amp; Andhra Pradesh</strong>.
              </p>
            </div>
            <Link
              href="/marketplace?category=CGM+Sensors"
              className="text-sky-700 hover:text-amber-600 font-semibold text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              Compare &amp; Shop All CGMs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {CGM_PRODUCTS.map((cgm) => (
              <ProductCard key={cgm.id} product={cgm} />
            ))}
          </div>

          {/* SEO CGM Comparison Matrix Table */}
          <div className="bg-sky-50/60 border border-sky-100 rounded-3xl p-6 sm:p-8 overflow-x-auto">
            <h3 className="font-display font-bold text-slate-900 text-xl mb-4">
              CGM Sensor Comparison — India Price &amp; Specs (Taxes &amp; Courier Included)
            </h3>
            <table className="w-full text-left text-sm text-slate-700 min-w-[640px]">
              <thead>
                <tr className="border-b border-sky-200 text-xs uppercase font-bold text-slate-500">
                  <th className="pb-3 pr-4">Sensor Model</th>
                  <th className="pb-3 pr-4">Wear Life</th>
                  <th className="pb-3 pr-4">Monitoring Style</th>
                  <th className="pb-3 pr-4">Best For</th>
                  <th className="pb-3 pr-4">All-Inclusive Price</th>
                  <th className="pb-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100">
                {CGM_PRODUCTS.map((cgm) => (
                  <tr key={cgm.id}>
                    <td className="py-3.5 pr-4 font-bold text-slate-900">{cgm.name}</td>
                    <td className="py-3.5 pr-4 font-mono text-xs">{cgm.wearDays} Days</td>
                    <td className="py-3.5 pr-4 text-xs">{cgm.tagline}</td>
                    <td className="py-3.5 pr-4 text-xs font-semibold text-sky-700">{cgm.target}</td>
                    <td className="py-3.5 pr-4 font-mono font-extrabold text-slate-900">
                      ₹{cgm.price.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 text-right">
                      <Link
                        href={`/products/${cgm.id}`}
                        className="text-sky-600 hover:text-amber-600 font-semibold text-xs inline-flex items-center gap-0.5"
                      >
                        View <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 2. DEDICATED TYPE 1 (TD1) & TYPE 2 DIABETES CARE */}
      <section className="py-20 bg-gradient-to-b from-sky-50/70 to-white border-y border-sky-100">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center mb-14">
            <span className="inline-flex items-center gap-2 bg-white border border-sky-200 text-sky-700 px-4 py-1.5 rounded-full text-xs font-semibold mb-4">
              Condition-Specific Diabetes Care
            </span>
            <h2 className="font-display text-3xl md:text-5xl font-extrabold text-slate-900 mb-4">
              Dedicated to <span className="text-sky-600">Type 1 (TD1)</span> &amp;{' '}
              <span className="text-amber-600">Type 2 Diabetes</span>
            </h2>
            <p className="text-slate-600 text-lg leading-relaxed">
              Every diabetes warrior needs reliable access to life-critical devices and cold-chain
              insulin therapy without running across multiple pharmacies.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* T1D / TD1 Card */}
            <article className="bg-white border border-sky-100 rounded-3xl p-7 sm:p-9 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-11 h-11 rounded-2xl bg-sky-600 text-white flex items-center justify-center">
                    <HeartPulse className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700">
                      T1D / TD1 Management
                    </span>
                    <h3 className="font-display font-extrabold text-2xl text-slate-900">
                      Type 1 Diabetes (TD1) Store
                    </h3>
                  </div>
                </div>
                <p className="text-slate-600 text-base leading-relaxed mb-6">
                  Round-the-clock insulin dependence demands real-time glucose alerts, reliable basal
                  &amp; rapid-acting insulins, sterile 4mm needles, Glucagon hypo kits, and 2°C–8°C
                  travel protection.
                </p>
                <ul className="space-y-2.5 mb-8">
                  {[
                    'Real-Time CGMs: Libre 2 Plus (₹4,300), iCan i6 (₹3,650), Linx (₹3,200)',
                    'Basal & Fast Bolus Insulins: Tresiba, Lantus, Fiasp, NovoRapid, Humalog',
                    'Emergency Glucagon Kit, BD 32G 4mm Needles & FRIO / Godrej Coolers',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-sky-600 mt-1 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/diabetes/type-1"
                className="inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-6 py-3.5 rounded-full text-sm font-semibold"
              >
                Explore Type 1 (TD1) Essentials <ArrowRight className="w-4 h-4" />
              </Link>
            </article>

            {/* T2D Card */}
            <article className="bg-white border border-sky-100 rounded-3xl p-7 sm:p-9 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center">
                    <Pill className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-700">
                      T2D Glycemic Control
                    </span>
                    <h3 className="font-display font-extrabold text-2xl text-slate-900">
                      Type 2 Diabetes Care Store
                    </h3>
                  </div>
                </div>
                <p className="text-slate-600 text-base leading-relaxed mb-6">
                  Combine metabolic spike insights from 14–15 day CGMs with trusted Type 2 oral
                  therapies, SGLT2 cardio-renal protectors, oral GLP-1, and premix/basal insulins.
                </p>
                <ul className="space-y-2.5 mb-8">
                  {[
                    'FreeStyle Libre 14-Day (₹3,000) & Sinocare iCan i6 for meal spike tracking',
                    'Oral Type 2 Therapies: Rybelsus 7mg, Jardiance 10mg, Forxiga, Glycomet-GP',
                    'Basal & Premix Pens: Toujeo, Lantus, Ryzodeg 70/30 + Accu-Chek Strips',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-amber-500 mt-1 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/diabetes/type-2"
                className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-3.5 rounded-full text-sm font-semibold"
              >
                Explore Type 2 Care Catalog <ArrowRight className="w-4 h-4" />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* 3. INSULINS & ALL DIABETES MEDICINES PREVIEW */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 bg-sky-50 border border-sky-200 text-sky-700 px-4 py-1.5 rounded-full text-xs font-semibold mb-4">
                <Snowflake className="w-4 h-4 text-sky-600" />
                Complete Diabetes Pharmacy &amp; Supplies
              </span>
              <h2 className="font-display text-3xl md:text-5xl font-extrabold text-slate-900">
                Insulins, Oral Care &amp; Coolers
              </h2>
              <p className="text-slate-600 mt-3 text-lg">
                Everything needed for uninterrupted daily insulin therapy and glycemic control across
                India.
              </p>
            </div>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-2 text-sky-700 hover:text-amber-600 font-semibold text-sm whitespace-nowrap"
            >
              View Full Store Catalog ({CGM_PRODUCTS.length + INSULIN_AND_MEDICINE_PRODUCTS.length} Products){' '}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {INSULIN_AND_MEDICINE_PRODUCTS.slice(0, 6).map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. COLD-CHAIN & ALL-INDIA DISPATCH BANNER (Matches AVI India Deep Sky Banner) */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-br from-sky-600 via-sky-700 to-[#0B2A4A] rounded-[2rem] p-7 sm:p-10 md:p-14 text-white shadow-xl shadow-sky-900/15 relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-white opacity-20 pointer-events-none" />
            <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-300/40 text-amber-200 px-4 py-1.5 rounded-full text-xs font-semibold">
                  <Truck className="w-4 h-4" />
                  4–5 Working Days All-India Dispatch · Hyderabad &amp; Vizag Express
                </div>
                <h2 className="font-display text-3xl md:text-4xl font-extrabold leading-tight">
                  Cold-Chain Verified Insulin &amp; Authentic Sealed CGM Sensors.
                </h2>
                <p className="text-sky-50 text-base sm:text-lg leading-relaxed max-w-2xl">
                  Orders placed Monday through Saturday ship promptly to Telangana (Hyderabad), Andhra
                  Pradesh (Visakhapatnam, Vijayawada), and every PIN code in India—with taxes,
                  cold-pack protection, and delivery already included.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-col gap-3">
                <Link
                  href="/marketplace"
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-6 py-3.5 rounded-full font-bold text-sm text-center shadow-lg"
                >
                  Open Diabetes Store
                </Link>
                <Link
                  href="/contact"
                  className="bg-white/15 hover:bg-white/25 border border-white/30 text-white px-6 py-3.5 rounded-full font-semibold text-sm text-center"
                >
                  Bulk Clinic / Support Inquiry
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQ SECTION */}
      <section className="py-20 bg-sky-50/50 border-t border-sky-100">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">
              Diabetes &amp; CGM Store FAQ
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 mt-2">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {DIABETES_STORE_FAQS.map((item) => (
              <div
                key={item.q}
                className="bg-white border border-sky-100 rounded-2xl p-6 md:p-7 shadow-xs"
              >
                <h3 className="font-bold text-slate-900 text-lg mb-2">{item.q}</h3>
                <p className="text-slate-600 text-base leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
