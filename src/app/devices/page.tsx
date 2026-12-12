import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Devices Directory (Dormant)',
  robots: { index: false, follow: false },
};

export default function DevicesPage() {
  return <DormantNotice moduleName="Standalone Devices Hub" />;
}
