import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Clinical Tools (Dormant)',
  robots: { index: false, follow: false },
};

export default function ResourcesPage() {
  return <DormantNotice moduleName="Clinical Tools & Calculators" />;
}
