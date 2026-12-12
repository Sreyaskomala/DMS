import type { Metadata } from 'next';
import { getAdminSession, isAdminAuthConfigured } from '@/lib/admin-auth';
import {
  getAllAdminProducts,
  getAllCoupons,
  getAllOrders,
  getAllTickets,
  getPersistenceMode,
} from '@/lib/inventory-store';
import { AdminDashboard } from '@/components/admin-dashboard';
import { AdminLoginGate } from '@/components/admin-login-gate';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Console',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    return <AdminLoginGate configured={isAdminAuthConfigured()} />;
  }

  const [products, orders, tickets, coupons] = await Promise.all([
    getAllAdminProducts(),
    getAllOrders(),
    getAllTickets(),
    getAllCoupons(),
  ]);

  return (
    <AdminDashboard
      adminEmail={session.email}
      persistenceMode={getPersistenceMode()}
      initialProducts={products}
      initialOrders={orders}
      initialTickets={tickets}
      initialCoupons={coupons}
    />
  );
}
