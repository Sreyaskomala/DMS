import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Analytics (Dormant)',
  robots: { index: false, follow: false },
};

export default function DashboardAnalyticsPage() {
  return <DormantNotice moduleName="Glucose Analytics" />;
}
