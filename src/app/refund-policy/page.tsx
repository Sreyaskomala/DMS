import type { Metadata } from 'next';
import { PolicyPageShell } from '@/components/policy-page-shell';
import { SITE_URL } from '@/lib/store-catalog';

export const metadata: Metadata = {
  title: 'Cancellation, Return & Refund Policy',
  alternates: { canonical: `${SITE_URL}/refund-policy` },
};

export default function RefundPolicyPage() {
  return (
    <PolicyPageShell
      title="Cancellation, Return & Refund Policy"
      subtitle="Clear eligibility for sealed CGM devices, temperature-sensitive insulins, and damaged-in-transit orders."
      sections={[
        {
          heading: '1. Order Cancellation',
          body: [
            'Orders may be cancelled prior to courier handover by contacting +91 98490 12345 or raising an urgent ticket on Customer Care with your Order ID.',
          ],
        },
        {
          heading: '2. Eligible Returns & Replacements',
          body: [
            'If you receive an incorrect item, physically damaged parcel, broken seal on arrival, or short-expiry unit, share unboxing photos within 48 hours of delivery for a zero-cost replacement or full refund.',
            'Because cold-chain insulins (2°C–8°C) and sterile sealed CGM applicators cannot be resold once opened or outside controlled storage, opened sensors and temperature-sensitive medications are non-returnable unless defective or damaged on arrival.',
          ],
        },
        {
          heading: '3. Refund Timelines',
          body: [
            'Approved refunds for prepaid UPI/Card orders are credited back to the original payment method within 5–7 working days.',
          ],
        },
      ]}
    />
  );
}
