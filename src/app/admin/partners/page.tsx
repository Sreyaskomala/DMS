import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Partner Admin (Dormant)',
  robots: { index: false, follow: false },
};

export default function AdminPartnersPage() {
  return <DormantNotice moduleName="Partner Compliance Admin" />;
}
