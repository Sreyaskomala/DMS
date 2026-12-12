import type { Metadata } from 'next';
import { PolicyPageShell } from '@/components/policy-page-shell';
import { SITE_URL } from '@/lib/store-catalog';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  alternates: { canonical: `${SITE_URL}/privacy-policy` },
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageShell
      title="Privacy Policy"
      subtitle="How Insulin Inside handles patient contact information, shipping addresses, and uploaded prescriptions."
      sections={[
        {
          heading: '1. Information We Collect',
          body: [
            'When you place an order, create an account, or submit a customer care request, we collect your name, mobile number, shipping address, PIN code, email (if provided), and optional Schedule H prescription uploads.',
          ],
        },
        {
          heading: '2. Purpose & Strict Confidentiality',
          body: [
            'Your contact details and prescription records are used strictly to verify pharmacist compliance, dispatch orders via insured courier partners, and provide order tracking and customer care.',
            'We never sell, rent, or trade patient health information or contact numbers to third-party ad networks.',
          ],
        },
        {
          heading: '3. Account & Data Deletion Requests',
          body: [
            'To update saved details or request deletion of your customer account records, email support@insulininside.org from your registered email or raise a ticket on Customer Care.',
          ],
        },
      ]}
    />
  );
}
