import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2, Snowflake, FileText, Truck, ShieldCheck } from 'lucide-react';
import { ALL_STORE_PRODUCTS, SITE_URL } from '@/lib/store-catalog';
import { AddToCartButton } from '@/components/add-to-cart-button';
import { ProductCard } from '@/components/product-card';

interface Props {
  params: Promise<{ productId: string }>;
}

export async function generateStaticParams() {
  return ALL_STORE_PRODUCTS.map((p) => ({ productId: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { productId } = await params;
  const product = ALL_STORE_PRODUCTS.find((p) => p.id === productId);
  if (!product) return {};

  const canonical = `${SITE_URL}/products/${product.id}`;
  return {
    title: `${product.name} Price ₹${product.price.toLocaleString('en-IN')} Online India`,
    description: `${product.tagline} All taxes & 4–5 working day Pan-India shipping included. Order genuine ${product.name} for ${product.target} at Insulin Inside.`,
    keywords: product.seoKeywords,
    alternates: { canonical },
    openGraph: {
      title: `${product.name} | ₹${product.price.toLocaleString('en-IN')} All-Inclusive`,
      description: product.description,
      url: canonical,
      type: 'website',
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { productId } = await params;
  const product = ALL_STORE_PRODUCTS.find((p) => p.id === productId);

  if (!product) notFound();

  const related = ALL_STORE_PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  ).slice(0, 3);

  const savings = product.mrp - product.price;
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
        brand: { '@type': 'Brand', name: product.brand },
        category: product.category,
        description: product.description,
        sku: product.id,
        url: `${SITE_URL}/products/${product.id}`,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: product.price,
          availability: 'https://schema.org/InStock',
          url: `${SITE_URL}/products/${product.id}`,
        },
      },
    ],
  };

  return (
    <div className="min-h-screen pt-10 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />

      <div className="container mx-auto px-4 sm:px-6 space-y-16">
        <div>
          <Link
            href="/marketplace"
            className="text-sky-600 font-bold text-sm mb-8 inline-flex items-center hover:text-amber-600"
          >
            <span className="mr-2">←</span> Back to Diabetes Store
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Main Details */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 px-3.5 py-1 rounded-full">
                  {product.brand} · {product.category}
                </span>
                <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3.5 py-1 rounded-full">
                  {product.target}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
                {product.name}
              </h1>

              <p className="text-lg font-semibold text-sky-700">{product.tagline}</p>
              <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                {product.description}
              </p>

              {/* Price Box */}
              <div className="bg-white border border-sky-100 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-display font-extrabold text-4xl text-slate-900">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  {savings > 0 && (
                    <span className="text-base text-slate-400 line-through font-mono">
                      ₹{product.mrp.toLocaleString('en-IN')}
                    </span>
                  )}
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                    GST &amp; Pan-India Delivery Included · No Hidden Cost
                  </span>
                </div>

                <p className="text-xs font-mono text-slate-500">
                  Pack Size: {product.unitLabel}
                  {product.wearDays ? ` · ${product.wearDays}-Day Sensor` : ''}
                </p>

                <AddToCartButton product={product} />
              </div>

              {/* Specifications */}
              <div className="bg-white border border-sky-100 rounded-3xl p-6 shadow-sm space-y-4">
                <h2 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-widest flex items-center">
                  <span className="w-4 h-[2px] bg-sky-600 mr-2" /> Key Highlights &amp; Specifications
                </h2>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  {product.highlights.map((h) => (
                    <div key={h} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Product Photo & Assurance Card */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white border border-sky-100 rounded-3xl p-3 shadow-sm">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-sky-50">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </div>
              </div>

              <div className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-7 shadow-sm space-y-5">
                <h2 className="font-display font-bold text-lg text-slate-900">
                  Direct Dispatch &amp; Cold-Chain Promise
                </h2>

                <div className="space-y-4 text-sm text-slate-600">
                  <div className="flex items-start gap-3">
                    <Truck className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-900">4–5 Working Days Across India</p>
                      <p className="text-xs mt-0.5 leading-relaxed">
                        Orders placed Mon–Sat ship promptly. Fast express delivery to Hyderabad
                        (Telangana) and Visakhapatnam / Vijayawada (Andhra Pradesh).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-900">100% Authentic Sealed Batches</p>
                      <p className="text-xs mt-0.5 leading-relaxed">
                        Pay online via UPI / Cards or Pay on Delivery — get instant order receipt and fast doorstep dispatch.
                      </p>
                    </div>
                  </div>

                  {product.coldChain && (
                    <div className="flex items-start gap-3">
                      <Snowflake className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-slate-900">2°C–8°C Cold-Chain Protected</p>
                        <p className="text-xs mt-0.5 leading-relaxed">
                          Insulated thermal gel packaging verified for biologic insulin stability.
                        </p>
                      </div>
                    </div>
                  )}

                  {product.prescriptionRequired && (
                    <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-3.5">
                      <FileText className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-amber-900">Prescription Verified (Schedule H)</p>
                        <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                          Share your doctor’s prescription after order confirmation via WhatsApp or
                          support email before dispatch.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="pt-10 border-t border-sky-200/70 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              More in {product.category}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
