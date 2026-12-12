import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Chemist Portal (Dormant)',
  robots: { index: false, follow: false },
};

export default function PharmacyPortalPage() {
  return <DormantNotice moduleName="Chemist Portal" />;
}
