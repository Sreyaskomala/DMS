import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/admin-auth';
import { getAllAdminProducts, getAllOrders } from '@/lib/inventory-store';
import { AdminDashboard } from '@/components/admin-dashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Inventory & Order Portal',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/login');
  }

  const [products, orders] = await Promise.all([
    getAllAdminProducts(),
    getAllOrders(),
  ]);

  return (
    <AdminDashboard
      adminEmail={session.email}
      initialProducts={products}
      initialOrders={orders}
    />
  );
}
