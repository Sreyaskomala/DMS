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
      subtitle="Transparent cancellation rules, prepaid & COD refund timelines, and 48-hour damaged-on-arrival replacement terms."
      sections={[
        {
          heading: '1. Order Cancellation (Before Courier Handover)',
          body: [
            'Prepaid and COD orders can be cancelled any time prior to courier dispatch by selecting "Order Cancellation (Pre-Dispatch)" on the Customer Care form or calling +91 98490 12345 with your Order ID.',
            'Prepaid cancellations receive a 100% refund back to the original payment method without deduction.',
          ],
        },
        {
          heading: '2. Damaged, Wrong Item, or Cold-Chain Excursion Claims (48 Hours)',
          body: [
            'Share clear parcel unboxing photos, batch details, and Order ID within 48 hours of delivery under the "Cold-Chain Excursion / Spoilage Incident" support category for a no-cost replacement or refund.',
            'Due to CDSCO temperature and sterility regulations, opened CGM sensor packs and temperature-sensitive insulins cannot be resold once delivered in intact sealed condition.',
          ],
        },
        {
          heading: '3. Prepaid & Cash on Delivery (COD) Refund Timelines',
          body: [
            'Prepaid UPI, Card, and NetBanking refunds are processed back to the original payment instrument within 5–7 working days of approval.',
            'Cash on Delivery (COD) refunds (for eligible damaged/returned parcels after verification) are settled directly via IMPS/NEFT or verified customer UPI transfer within 5–7 working days once bank/UPI details are confirmed.',
          ],
        },
      ]}
    />
  );
}
