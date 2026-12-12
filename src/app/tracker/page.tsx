import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Glucose & Insulin Tracker (Dormant)',
  robots: { index: false, follow: false },
};

export default function TrackerPage() {
  return <DormantNotice moduleName="Glucose & Insulin Tracker" />;
}
