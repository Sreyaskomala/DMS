import type { Metadata } from 'next';
import { CheckoutView } from '@/components/checkout-view';
import { SITE_URL } from '@/lib/store-catalog';

export const metadata: Metadata = {
  title: 'Checkout & Payment',
  description:
    'Complete your CGM, insulin, and diabetes medication order via UPI, Cards, NetBanking, or Pay on Delivery across India.',
  robots: { index: false, follow: false },
  alternates: { canonical: `${SITE_URL}/checkout` },
};

export default function CheckoutPage() {
  return <CheckoutView />;
}
