import type { Metadata } from 'next';
import { LoginView } from '@/components/login-view';

export const metadata: Metadata = {
  title: 'Login & Order Tracker',
  description: 'Sign in to Insulin Inside Admin Inventory Portal or track your diabetes care order.',
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return <LoginView />;
}
