import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Community (Dormant)',
  robots: { index: false, follow: false },
};

export default function CommunityPage() {
  return <DormantNotice moduleName="Diabetes Community Forum" />;
}
