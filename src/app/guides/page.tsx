import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Clinical Guides (Dormant)',
  robots: { index: false, follow: false },
};

export default function GuidesPage() {
  return <DormantNotice moduleName="Clinical Guides" />;
}
