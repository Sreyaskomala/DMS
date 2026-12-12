import type { Metadata } from 'next';
import { PolicyPageShell } from '@/components/policy-page-shell';
import { SITE_URL } from '@/lib/store-catalog';

export const metadata: Metadata = {
  title: 'Cold-Chain & Pan-India Shipping Policy',
  alternates: { canonical: `${SITE_URL}/shipping-policy` },
};

export default function ShippingPolicyPage() {
  return (
    <PolicyPageShell
      title="Cold-Chain & All-India Shipping Policy"
      subtitle="Dispatch timelines, 2°C–8°C insulin thermal protection, and transparent GST-inclusive delivery."
      sections={[
        {
          heading: '1. Transparent All-Inclusive Pricing',
          body: [
            'Every product price displayed on Insulin Inside includes applicable GST and insured Pan-India courier delivery unless explicitly marked otherwise.',
          ],
        },
        {
          heading: '2. Dispatch & Delivery Windows',
          body: [
            'Orders placed Monday through Saturday before 3:00 PM IST are processed for same-day or next-working-day dispatch (following prescription check on Schedule H items).',
            'Standard All-India delivery takes 4–5 working days. Priority express transit (1–2 working days) operates across Hyderabad, Secunderabad, Telangana, Visakhapatnam, Vijayawada, and Andhra Pradesh.',
          ],
        },
        {
          heading: '3. 2°C–8°C Cold-Chain Insulin Packaging',
          body: [
            'All biologic insulins and glucagon kits ship inside thermal-insulated pouches/EPS boxes with conditioned medical gel packs to guard against heat excursions during transit.',
          ],
        },
      ]}
    />
  );
}
