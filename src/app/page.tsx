import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronRight,
  CreditCard,
  ShieldCheck,
  Snowflake,
  Truck,
} from 'lucide-react';
import {
  DIABETES_STORE_FAQS,
  SITE_URL,
} from '@/lib/store-catalog';
import { getPublicCatalogProducts } from '@/lib/inventory-store';
import { ProductCard } from '@/components/product-card';
import { StorefrontCatalog } from '@/components/storefront-catalog';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Insulin Inside | Buy CGM Sensors, Insulin & Diabetes Medicines Online India',
  description:
    'Shop genuine FreeStyle Libre 2 Plus (₹4,300), Sinocare iCan i6 (₹3,650), Linx CGM (₹3,200), FreeStyle Libre 14-Day (₹3,000), cold-chain insulins, and Type 1 (TD1) & Type 2 diabetes medicines online. Free All-India 4–5 working day shipping.',
  alternates: { canonical: SITE_URL },
};

export default async function Home() {
  const liveProducts = await getPublicCatalogProducts();
  const cgmList = liveProducts.filter((p) => p.category === 'CGM Sensors').slice(0, 4);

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
      ...cgmList.map((p) => ({
        '@type': 'Product',
        name: p.name,
        image: p.image.startsWith('http') ? p.image : `${SITE_URL}${p.image}`,
        brand: { '@type': 'Brand', name: p.brand },
        description: p.description,
        sku: p.id,
        url: `${SITE_URL}/products/${p.id}`,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: p.price,
          availability: p.stockQty > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          url: `${SITE_URL}/products/${p.id}`,
        },
      })),
    ],
  };

  return (
    <div className="bg-transparent">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
      />

      {/* STOREFRONT HERO — Clean Studio Visual + Instant Shop CTAs */}
      <section className="relative pt-8 pb-12 lg:pt-12 lg:pb-14 border-b border-sky-100">
        <div className="absolute inset-0 bg-sky-grid pointer-events-none opacity-60" aria-hidden="true" />

        <div className="container mx-auto px-4 sm:px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Store Pitch */}
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 bg-white border border-sky-200 px-3.5 py-1 rounded-full text-xs font-semibold text-sky-900 shadow-xs">
              India’s Diabetes Store &amp; Support Ecosystem · Affordability · Dignity · Belonging
            </span>

            <h1
              className="font-display font-extrabold text-slate-900 leading-[1.08]"
              style={{ fontSize: 'clamp(2.15rem, 4vw, 3.35rem)' }}
            >
              Living with <span className="text-sky-700">diabetes</span>.{' '}
              <span className="text-amber-700">Together.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              Order sealed CGM sensors, 2°C–8°C cold-chain insulins, and Type 1 (TD1) &amp; Type 2
              medicines at transparent all-inclusive prices — alongside free glucose tracking, Indian
              carb counts, emotional peer support, and government aid discovery.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#cgm-bestsellers"
                className="bg-sky-700 hover:bg-sky-800 text-white px-6 py-3.5 rounded-full font-bold text-sm inline-flex items-center gap-2 shadow-md shadow-sky-700/20"
              >
                Shop CGM Sensors <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#full-store"
                className="bg-white border border-sky-200 hover:border-sky-400 text-slate-800 px-6 py-3.5 rounded-full font-semibold text-sm inline-flex items-center gap-2"
              >
                Browse All Medicines
              </a>
              <Link
                href="/assist"
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-5 py-3.5 rounded-full font-bold text-sm inline-flex items-center gap-2"
              >
                Need Help Today
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-2 text-xs font-semibold text-slate-700">
              <div className="bg-white border border-sky-100 rounded-xl p-2.5 flex items-center gap-2">
                <Truck className="w-4 h-4 text-sky-600 shrink-0" />
                <span>4–5 Days Pan-India</span>
              </div>
              <div className="bg-white border border-sky-100 rounded-xl p-2.5 flex items-center gap-2">
                <Snowflake className="w-4 h-4 text-sky-600 shrink-0" />
                <span>2°C–8°C Cold Pack</span>
              </div>
              <div className="bg-white border border-sky-100 rounded-xl p-2.5 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-amber-500 shrink-0" />
                <span>UPI / Card / COD</span>
              </div>
            </div>
          </div>

          {/* Right Clean Studio Product Kit */}
          <div className="lg:col-span-6">
            <div className="bg-white border border-sky-100 rounded-3xl p-3 shadow-lg shadow-sky-900/10">
              <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-sky-50">
                <Image
                  src="/store/hero-cgm-kit.jpg"
                  alt="CGM Sensors, Insulin Pen and Cold-Chain Kit available on Insulin Inside"
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 48vw"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3">
                {cgmList.map((cgm) => (
                  <Link
                    key={cgm.id}
                    href={`/products/${cgm.id}`}
                    className="bg-sky-50/70 hover:bg-sky-100/70 border border-sky-100 rounded-xl px-2.5 py-2.5 text-center"
                  >
                    <p className="font-display font-extrabold text-base text-sky-700">
                      ₹{cgm.price.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-700 truncate mt-0.5">
                      {cgm.name.replace(' CGM Sensor', '').replace(' (Vitatok Compatible)', '')}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT DO YOU NEED TODAY? — Vision 2030 Ecosystem Launchpad */}
      <section id="ecosystem-pillars" className="scroll-mt-28 py-10 bg-sky-50/50 border-b border-sky-100">
        <div className="container mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                What Do You Need Today?
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Every person. Every type. Every stage — free tools &amp; community even if you never buy.
              </p>
            </div>
            <Link href="/foundation" className="text-xs sm:text-sm font-bold text-sky-700 hover:underline">
              Explore Inside Foundation →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link href="/savings" className="bg-white border border-sky-100 hover:border-sky-400 rounded-2xl p-5 space-y-1.5 shadow-xs">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Inside Pharmacy</p>
              <h3 className="font-display text-lg font-extrabold text-slate-900">Reduce Diabetes Expenses</h3>
              <p className="text-xs text-slate-600">MRP vs direct pricing comparison, 30-day savings optimizer &amp; TS/AP cold-chain chemist locator.</p>
            </Link>
            <Link href="/track" className="bg-white border border-sky-100 hover:border-sky-400 rounded-2xl p-5 space-y-1.5 shadow-xs">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Inside Track</p>
              <h3 className="font-display text-lg font-extrabold text-slate-900">Manage My Glucose &amp; Sensors</h3>
              <p className="text-xs text-slate-600">Log glucose &amp; carbs, analyze Libre/iCan/Linx CSV Time-in-Range, and print doctor summaries.</p>
            </Link>
            <Link href="/nutrition" className="bg-white border border-sky-100 hover:border-sky-400 rounded-2xl p-5 space-y-1.5 shadow-xs">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Inside Nutrition</p>
              <h3 className="font-display text-lg font-extrabold text-slate-900">Indian Food &amp; Carb Database</h3>
              <p className="text-xs text-slate-600">Build My Plate with idli, pesarattu, biryani, roti, dal &amp; regional meals cleanly.</p>
            </Link>
            <Link href="/mind" className="bg-white border border-sky-100 hover:border-sky-400 rounded-2xl p-5 space-y-1.5 shadow-xs">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Inside Mind</p>
              <h3 className="font-display text-lg font-extrabold text-slate-900">Emotional &amp; Burnout Support</h3>
              <p className="text-xs text-slate-600">Confidential peer listening in Telugu, Hindi &amp; English + Tele MANAS 14416 helpline access.</p>
            </Link>
            <Link href="/access" className="bg-white border border-sky-100 hover:border-sky-400 rounded-2xl p-5 space-y-1.5 shadow-xs">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Inside Access</p>
              <h3 className="font-display text-lg font-extrabold text-slate-900">Govt Schemes &amp; Free Insulin</h3>
              <p className="text-xs text-slate-600">Find Jan Aushadhi Kendras, CDiC free pediatric care, Rajiv Aarogyasri &amp; NTR Vaidya Seva.</p>
            </Link>
            <Link href="/assist" className="bg-amber-50/70 border border-amber-200 hover:border-amber-400 rounded-2xl p-5 space-y-1.5 shadow-xs">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-800">Inside Assist · Urgent Help</p>
              <h3 className="font-display text-lg font-extrabold text-slate-900">Failed Sensor / Travel Help</h3>
              <p className="text-xs text-slate-700">Draft Abbott/Sinocare sensor replacement claims, airport security guides &amp; urgent help.</p>
            </Link>
          </div>
        </div>
      </section>

      {/* BESTSELLER CGM SENSORS — Photo Cards + Instant Add to Cart / Buy Now */}
      <section id="cgm-bestsellers" className="scroll-mt-28 py-12 bg-white border-b border-sky-100">
        <div className="container mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                Shop CGM Sensors (All-Inclusive Price)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                GST &amp; 4–5 working day courier already included. Dispatch Mon–Sat across India.
              </p>
            </div>
            <Link
              href="/marketplace?category=CGM+Sensors"
              className="text-xs sm:text-sm font-bold text-sky-700 hover:text-amber-600 inline-flex items-center gap-1"
            >
              Compare All Sensors <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {cgmList.map((cgm) => (
              <ProductCard key={cgm.id} product={cgm} />
            ))}
          </div>
        </div>
      </section>

      {/* FULL INTERACTIVE SHOP CATALOG RIGHT ON HOME */}
      <section id="full-store" className="scroll-mt-28 py-14 bg-sky-50/35 border-b border-sky-100">
        <div className="container mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                Complete Diabetes Storefront
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Filter CGMs, cold-chain insulins, Type 2 tablets, pen needles, test strips, and coolers.
              </p>
            </div>
            <div className="flex gap-3 text-xs font-bold">
              <Link
                href="/diabetes/type-1"
                className="px-3.5 py-2 rounded-full bg-white border border-sky-200 text-sky-700 hover:border-sky-400"
              >
                Type 1 (TD1) Picks →
              </Link>
              <Link
                href="/diabetes/type-2"
                className="px-3.5 py-2 rounded-full bg-white border border-amber-200 text-amber-700 hover:border-amber-400"
              >
                Type 2 Picks →
              </Link>
            </div>
          </div>

          <StorefrontCatalog products={liveProducts} />
        </div>
      </section>

      {/* CGM QUICK COMPARISON MATRIX FOR SEARCH & CLARITY */}
      <section className="py-14 bg-white border-b border-sky-100">
        <div className="container mx-auto px-4 sm:px-6 space-y-6">
          <div className="bg-sky-50/60 border border-sky-100 rounded-3xl p-6 sm:p-8 overflow-x-auto">
            <h2 className="font-display font-bold text-slate-900 text-xl mb-4">
              CGM Price &amp; Feature Comparison (India)
            </h2>
            <table className="w-full text-left text-sm text-slate-700 min-w-[640px]">
              <thead>
                <tr className="border-b border-sky-200 text-xs uppercase font-bold text-slate-500">
                  <th className="pb-3 pr-4">Sensor</th>
                  <th className="pb-3 pr-4">Duration</th>
                  <th className="pb-3 pr-4">Key Advantage</th>
                  <th className="pb-3 pr-4">Price (Incl. Delivery)</th>
                  <th className="pb-3 text-right">Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100">
                {cgmList.map((cgm) => (
                  <tr key={cgm.id}>
                    <td className="py-3.5 pr-4 font-bold text-slate-900">{cgm.name}</td>
                    <td className="py-3.5 pr-4 font-mono text-xs">{cgm.wearDays} Days</td>
                    <td className="py-3.5 pr-4 text-xs">{cgm.tagline}</td>
                    <td className="py-3.5 pr-4 font-mono font-extrabold text-sky-700">
                      ₹{cgm.price.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 text-right">
                      <Link
                        href={`/products/${cgm.id}`}
                        className="text-sky-700 hover:text-amber-600 font-bold text-xs inline-flex items-center gap-0.5"
                      >
                        Buy <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* DIRECT SUPPLY ASSURANCE & FAQ */}
      <section className="py-14 bg-sky-50/40">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl space-y-6">
          <div className="bg-gradient-to-r from-sky-600 to-[#0B2A4A] rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <ShieldCheck className="w-4 h-4" /> Fresh Stock · Hyderabad, Vizag &amp; All India
              </div>
              <h2 className="font-display font-extrabold text-2xl">
                Ready to place your order?
              </h2>
              <p className="text-sm text-sky-100">
                Add items to cart and complete checkout in under 60 seconds.
              </p>
            </div>
            <Link
              href="/checkout"
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-6 py-3.5 rounded-full font-bold text-sm text-center shrink-0"
            >
              Go to Checkout →
            </Link>
          </div>

          <div className="space-y-3 pt-4">
            <h2 className="font-display font-bold text-xl text-slate-900">Quick Store FAQs</h2>
            {DIABETES_STORE_FAQS.map((item) => (
              <div
                key={item.q}
                className="bg-white border border-sky-100 rounded-2xl p-5 shadow-xs"
              >
                <h3 className="font-bold text-slate-900 text-base mb-1.5">{item.q}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
