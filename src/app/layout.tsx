import type { Metadata } from 'next';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/600.css';
import './globals.css';
import { Providers } from '@/components/providers';
import { MarketingHeader } from '@/components/marketing-header';
import { SiteFooter } from '@/components/site-footer';
import { SITE_URL } from '@/lib/store-catalog';

export const metadata: Metadata = {
  title: {
    default:
      'Insulin Inside | India’s Dedicated Diabetes, Insulin & CGM Store (Type 1 TD1 & Type 2)',
    template: '%s | Insulin Inside — CGM Sensors, Insulins & Diabetes Care India',
  },
  description:
    'India’s dedicated e-commerce store for Diabetes, Type 1 (T1D / TD1) & Type 2 care. Shop genuine FreeStyle Libre 2 Plus, FreeStyle Libre, Sinocare iCan i6, Linx CGM sensors, cold-chain Insulins, oral diabetes medicines, needles & coolers with 4–5 day Pan-India delivery.',
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: 'Insulin Inside',
    title: 'Insulin Inside | India’s Dedicated Diabetes, Insulin & CGM Store',
    description:
      'Order genuine FreeStyle Libre 2 Plus, FreeStyle Libre 14-day, Sinocare iCan i6, Linx CGM, Insulins & Diabetes Medicines across India (4–5 working days).',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Insulin Inside | CGMs, Insulins & Diabetes Care India',
    description:
      'Dedicated Indian diabetes e-commerce store for Type 1 (TD1) & Type 2 Diabetes: CGMs, Insulins, Coolers & Oral Medicines.',
  },
  keywords: [
    'insulin',
    'diabetes',
    'td1',
    't1d',
    'type 1 diabetes',
    'type 2 diabetes',
    'type 1 and 2 diabetes store India',
    'CGM sensor price India',
    'FreeStyle Libre 2 Plus India',
    'FreeStyle Libre 14 day sensor online',
    'Sinocare iCan i6 India',
    'Linx CGM Vitatok sensor price',
    'buy insulin online India',
    'Lantus NovoRapid Fiasp Tresiba India',
    'diabetes medicine online Hyderabad Vizag Telangana Andhra Pradesh',
    'cold chain insulin delivery India',
  ],
};

const STORE_ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['Organization', 'Store', 'OnlineStore'],
      '@id': `${SITE_URL}/#organization`,
      name: 'Insulin Inside',
      alternateName: ['InsulinInside', 'Insulin Inside Diabetes Store India'],
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/icon`,
      },
      email: 'support@insulininside.org',
      telephone: '+91-98490-12345',
      description:
        'Dedicated e-commerce platform in India for Continuous Glucose Monitors (FreeStyle Libre 2 Plus, FreeStyle Libre, Sinocare iCan i6, Linx CGM), cold-chain Insulins, and Type 1 (T1D/TD1) & Type 2 Diabetes medications.',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Road No. 12, Banjara Hills',
        addressLocality: 'Hyderabad',
        addressRegion: 'Telangana',
        postalCode: '500034',
        addressCountry: 'IN',
      },
      areaServed: ['IN', 'Hyderabad', 'Telangana', 'Visakhapatnam', 'Andhra Pradesh'],
      knowsAbout: [
        'Type 1 Diabetes (T1D / TD1)',
        'Type 2 Diabetes (T2D)',
        'Continuous Glucose Monitoring (CGM)',
        'Cold-Chain Insulin Therapy',
        'Basal and Bolus Insulin Delivery',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Insulin Inside',
      inLanguage: 'en-IN',
      publisher: { '@id': `${SITE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/marketplace?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex flex-col text-slate-800 selection:bg-sky-100 selection:text-sky-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STORE_ORGANIZATION_SCHEMA) }}
        />
        <Providers>
          <MarketingHeader />
          <main className="flex-grow">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
