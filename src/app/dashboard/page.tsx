import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Daily Tracker Dashboard (Dormant)',
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return <DormantNotice moduleName="Daily Vitals Dashboard" />;
}
