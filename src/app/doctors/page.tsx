import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Doctor Directory (Dormant)',
  robots: { index: false, follow: false },
};

export default function DoctorsPage() {
  return <DormantNotice moduleName="Endocrinologist & Doctor Directory" />;
}
