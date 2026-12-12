import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/store-catalog';
import { ContactClient } from './_components/contact-client';

export const metadata: Metadata = {
  title: 'Contact & Order Support — CGMs, Insulins & Pan-India Dispatch',
  description:
    'Contact Insulin Inside for FreeStyle Libre 2 Plus, Sinocare iCan i6, Linx CGM orders, cold-chain insulin Rx verification, and Hyderabad/Telangana/Vizag/All-India delivery.',
  alternates: { canonical: `${SITE_URL}/contact` },
};

const CONTACT_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Contact', item: `${SITE_URL}/contact` },
  ],
};

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(CONTACT_SCHEMA) }}
      />
      <ContactClient />
    </>
  );
}
