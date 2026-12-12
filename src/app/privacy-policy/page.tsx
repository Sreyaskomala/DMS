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
          heading: '3. Tracker and support requests',
          body: [
            'Inside Track stores manual entries and sensor settings in this browser. CSV analysis runs locally. Anyone using this browser profile may see your log. Remove individual entries in Track or clear site data on this device. Clearing site data also removes other local settings.',
            'Callback, community, family, sponsorship and stock enquiries create support tickets. The support team receives your contact details, selected topic and note to arrange follow-up. Avoid including clinical records or details about a child. Use your ticket reference to request deletion through Customer Care.',
          ],
        },
        {
          heading: '4. Account & Data Deletion Requests',
          body: [
            'To update saved details or request deletion of your customer account records, email support@insulininside.org from your registered email or raise a ticket on Customer Care.',
          ],
        },
      ]}
    />
  );
}
