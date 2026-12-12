import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Diabetes Library (Dormant)',
  robots: { index: false, follow: false },
};

export default function LibraryPage() {
  return <DormantNotice moduleName="Diabetes Library" />;
}
