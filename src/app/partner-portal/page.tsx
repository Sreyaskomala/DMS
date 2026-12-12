import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Partner Portal (Dormant)',
  robots: { index: false, follow: false },
};

export default function PartnerPortalPage() {
  return <DormantNotice moduleName="Partner Surgical Hub Portal" />;
}
