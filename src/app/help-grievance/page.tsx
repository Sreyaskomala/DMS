import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Help & Grievance (Dormant)',
  robots: { index: false, follow: false },
};

export default function HelpGrievancePage() {
  return <DormantNotice moduleName="Legacy Grievance Desk" />;
}
