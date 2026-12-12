import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  Activity,
  CheckCircle2,
  FileText,
  Info,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  ThermometerSnowflake,
  Truck,
} from 'lucide-react';
import { ALL_STORE_PRODUCTS, SITE_URL } from '@/lib/store-catalog';
import { getClinicalProductProfile } from '@/lib/clinical-seo';
import { getProductById, getPublicCatalogProducts } from '@/lib/inventory-store';
import { AddToCartButton } from '@/components/add-to-cart-button';
import { PincodeChecker } from '@/components/pincode-checker';
import { ProductCard } from '@/components/product-card';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ productId: string }>;
}

export async function generateStaticParams() {
  return ALL_STORE_PRODUCTS.map((p) => ({ productId: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { productId } = await params;
  const product = await getProductById(productId);
  if (!product) return {};

  const canonical = `${SITE_URL}/products/${product.id}`;
  return {
    title: `${product.name} (${product.composition}) Price ₹${product.price.toLocaleString('en-IN')} Online India`,
    description: `${product.name} (${product.composition}) by ${product.manufacturer}. Read Uses, Benefits, Directions, Side Effects & Safety Advice. Price ₹${product.price.toLocaleString('en-IN')} incl. GST & 4–5 day Pan-India delivery.`,
    keywords: [...product.seoKeywords, product.composition, product.manufacturer],
    alternates: { canonical },
    openGraph: {
      title: `${product.name} | Uses, Composition, Price & Order Online`,
      description: product.description,
      url: canonical,
      type: 'website',
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { productId } = await params;
  const product = await getProductById(productId);
  if (!product) notFound();

  const catalog = await getPublicCatalogProducts();
  const related = catalog
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const clinical = getClinicalProductProfile(product);
  const savings = Math.max(0, product.mrp - product.price);
  const inStock = (product.stockQty ?? 0) > 0;

  const productSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Store', item: `${SITE_URL}/marketplace` },
          {
            '@type': 'ListItem',
            position: 3,
            name: product.name,
            item: `${SITE_URL}/products/${product.id}`,
          },
        ],
      },
      {
        '@type': 'Product',
        name: product.name,
        image: product.image.startsWith('http') ? product.image : `${SITE_URL}${product.image}`,
        brand: { '@type': 'Brand', name: product.brand },
        manufacturer: { '@type': 'Organization', name: product.manufacturer },
        category: product.category,
        description: clinical.overview,
        sku: product.id,
        url: `${SITE_URL}/products/${product.id}`,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: product.price,
          availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          url: `${SITE_URL}/products/${product.id}`,
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: clinical.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen pt-8 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />

      <div className="container mx-auto px-4 sm:px-6 space-y-12 max-w-6xl">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
          <Link href="/" className="hover:text-sky-700">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/marketplace?category=${encodeURIComponent(product.category)}`}
            className="hover:text-sky-700"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-slate-900 truncate">{product.name}</span>
        </nav>

        {/* Top Buy Box */}
        <section className="bg-white border border-sky-100 rounded-3xl p-5 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Real Photo */}
          <div className="lg:col-span-5">
            <div className="relative aspect-square rounded-2xl border border-sky-100 bg-white overflow-hidden p-4">
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                className="object-contain"
                sizes="(max-width: 1024px) 100vw, 38vw"
              />
            </div>
          </div>

          {/* Right Clinical Header + Price + Buy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
                {product.brand}
              </span>
              <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                {product.target}
              </span>
              {inStock ? (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  In Stock · {product.stockQty} Units Ready
                </span>
              ) : (
                <span className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                  Currently Out of Stock
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              {product.name}
            </h1>

            {/* 1mg-Style Salt / Manufacturer Quick Strip */}
            <div className="grid sm:grid-cols-2 gap-3 bg-sky-50/60 border border-sky-100 rounded-2xl p-4 text-xs">
              <div>
                <span className="text-slate-500 font-semibold uppercase block">Composition / Salt</span>
                <span className="text-slate-900 font-bold mt-0.5 block">{product.composition}</span>
              </div>
              <div>
                <span className="text-slate-500 font-semibold uppercase block">Manufacturer</span>
                <span className="text-slate-900 font-bold mt-0.5 block">{product.manufacturer}</span>
              </div>
              <div>
                <span className="text-slate-500 font-semibold uppercase block">Pack Size</span>
                <span className="text-slate-900 font-bold mt-0.5 block">{product.unitLabel}</span>
              </div>
              <div>
                <span className="text-slate-500 font-semibold uppercase block">Storage</span>
                <span className="text-slate-900 font-bold mt-0.5 block">{clinical.storageInstructions}</span>
              </div>
            </div>

            {/* Price & Order */}
            <div className="border-t border-sky-100 pt-4 space-y-4">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-display font-extrabold text-4xl text-slate-900">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {savings > 0 && (
                  <span className="text-base text-slate-400 line-through font-mono">
                    MRP ₹{product.mrp.toLocaleString('en-IN')}
                  </span>
                )}
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  Inclusive of GST &amp; All-India Courier
                </span>
              </div>

              {inStock ? (
                <AddToCartButton product={product} />
              ) : (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm font-semibold text-rose-800">
                  This item is currently out of stock. Message our dispatch desk on{' '}
                  <Link href="/contact" className="underline">
                    Contact Support
                  </Link>{' '}
                  for restock timing.
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-2.5 text-xs text-slate-600 pt-1">
                <div className="flex items-center gap-2 bg-sky-50/50 rounded-xl px-3 py-2 border border-sky-100">
                  <Truck className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>4–5 Working Days India (1–2d Hyderabad / Vizag)</span>
                </div>
                {product.coldChain ? (
                  <div className="flex items-center gap-2 bg-sky-50/50 rounded-xl px-3 py-2 border border-sky-100">
                    <Snowflake className="w-4 h-4 text-sky-600 shrink-0" />
                    <span>2°C–8°C Insulated Thermal Cold-Chain Pack</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 bg-sky-50/50 rounded-xl px-3 py-2 border border-sky-100">
                    <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>100% Genuine Sealed Batch</span>
                  </div>
                )}
              </div>

              {product.prescriptionRequired && (
                <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900">
                  <FileText className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Schedule H Prescription Medicine:</strong> Upload or share doctor prescription during checkout or on WhatsApp before dispatch.
                  </span>
                </div>
              )}

              <PincodeChecker coldChain={product.coldChain} />
            </div>
          </div>
        </section>

        {/* 1MG-STYLE STRUCTURED CLINICAL & MEDICINE INFORMATION (FULL SEO STACK) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            {/* Overview */}
            <article className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-7 shadow-xs space-y-3">
              <h2 className="font-display font-bold text-xl text-slate-900 flex items-center gap-2">
                <Info className="w-5 h-5 text-sky-600" /> Product Introduction
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{clinical.overview}</p>
            </article>

            {/* Uses & Benefits */}
            <article className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-7 shadow-xs space-y-3">
              <h2 className="font-display font-bold text-xl text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-sky-600" /> Uses &amp; Benefits of {product.name}
              </h2>
              <ul className="space-y-2.5">
                {clinical.usesAndBenefits.map((use) => (
                  <li key={use} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                    <span>{use}</span>
                  </li>
                ))}
              </ul>
            </article>

            {/* How It Works */}
            <article className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-7 shadow-xs space-y-3">
              <h2 className="font-display font-bold text-xl text-slate-900 flex items-center gap-2">
                <Activity className="w-5 h-5 text-sky-600" /> How {product.name} Works
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{clinical.howItWorks}</p>
            </article>

            {/* Directions for Use */}
            <article className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-7 shadow-xs space-y-3">
              <h2 className="font-display font-bold text-xl text-slate-900">Directions for Use</h2>
              <ol className="space-y-2.5 list-decimal pl-5 text-sm text-slate-700 leading-relaxed">
                {clinical.directionsForUse.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </article>

            {/* Side Effects */}
            <article className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-7 shadow-xs space-y-3">
              <h2 className="font-display font-bold text-xl text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-600" /> Common Side Effects &amp; Precautions
              </h2>
              <ul className="space-y-2 list-disc pl-5 text-sm text-slate-600 leading-relaxed">
                {clinical.sideEffects.map((eff) => (
                  <li key={eff}>{eff}</li>
                ))}
              </ul>
            </article>

            {/* Product-Specific FAQs */}
            <article className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
              <h2 className="font-display font-bold text-xl text-slate-900">
                Frequently Asked Questions about {product.name}
              </h2>
              <div className="space-y-3">
                {clinical.faqs.map((faq) => (
                  <div key={faq.q} className="bg-sky-50/50 border border-sky-100 rounded-2xl p-4">
                    <h3 className="font-bold text-slate-900 text-sm mb-1">{faq.q}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </article>
          </div>

          {/* Right Column: 1mg-Style Safety Advice Cards */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-sky-100 rounded-3xl p-6 shadow-xs space-y-4">
              <h2 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                <ThermometerSnowflake className="w-5 h-5 text-sky-600" /> Safety Advice
              </h2>
              <div className="space-y-3">
                {clinical.safetyAdvice.map((advice) => (
                  <div key={advice.topic} className="border border-sky-100 rounded-2xl p-3.5 bg-sky-50/35">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-xs text-slate-900">{advice.topic}</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-sky-200 text-sky-800">
                        {advice.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{advice.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-sky-50 border border-sky-100 rounded-3xl p-5 text-xs text-slate-600 space-y-2.5">
              <p className="font-bold text-slate-900">Clinical Source &amp; Pack Reference</p>
              <p>
                <strong>Source:</strong> {clinical.packInsertSource}
              </p>
              <p>
                <strong>Verification Status:</strong> {clinical.clinicalReviewStatus} (Last checked:{' '}
                {clinical.lastVerifiedDate})
              </p>
              <p className="leading-relaxed border-t border-sky-200 pt-2">
                This clinical summary is provided for patient education alongside genuine product supply.
                Always follow your endocrinologist or physician’s prescribed dosing and titration schedule.
              </p>
            </div>
          </aside>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="pt-8 border-t border-sky-200/70 space-y-6">
            <h2 className="font-display text-2xl font-extrabold text-slate-900">
              More in {product.category}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
