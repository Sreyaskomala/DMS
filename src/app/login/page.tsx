import type { Metadata } from 'next';
import { DormantNotice } from '@/components/dormant-notice';

export const metadata: Metadata = {
  title: 'Partner Login (Dormant)',
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return <DormantNotice moduleName="Account & Partner Login" />;
}
