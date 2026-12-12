import type { Metadata } from 'next';
import { PolicyPageShell } from '@/components/policy-page-shell';
import { SITE_URL } from '@/lib/store-catalog';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  alternates: { canonical: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <PolicyPageShell
      title="Terms & Conditions"
      subtitle="Terms governing online orders, Schedule H medication compliance, and medical disclaimers."
      sections={[
        {
          heading: '1. Medical Information Disclaimer',
          body: [
            'Clinical descriptions (composition, directions, uses, side effects, safety advice) are published strictly for patient education. Always adhere to your endocrinologist or physician’s prescribed dose and regimen.',
          ],
        },
        {
          heading: '2. Prescription Compliance',
          body: [
            'Orders containing Schedule H insulins or prescription antidiabetic tablets are fulfilled subject to valid physician prescription verification.',
          ],
        },
        {
          heading: '3. Pricing & Stock Availability',
          body: [
            'All displayed prices include applicable taxes and standard Pan-India delivery. Dispatch priority is subject to live batch availability.',
          ],
        },
      ]}
    />
  );
}
