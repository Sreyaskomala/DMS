import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Support & Donate (Dormant)',
  robots: { index: false, follow: false },
};

export default function DonatePage() {
  return <DormantNotice moduleName="Patient Assistance Program" />;
}
