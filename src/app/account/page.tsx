import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCustomerSession } from '@/lib/customer-auth';
import {
  findCustomerById,
  getCustomerOrders,
  getCustomerTickets,
  getPublicCatalogProducts,
} from '@/lib/inventory-store';
import { CustomerAccountView } from '@/components/customer-account-view';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'My Account & Orders',
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const session = await getCustomerSession();
  if (!session) {
    redirect('/login');
  }

  const customer = await findCustomerById(session.customerId);
  if (!customer) {
    redirect('/login');
  }

  const [orders, tickets, liveProducts] = await Promise.all([
    getCustomerOrders(customer.id, customer.mobile),
    getCustomerTickets(customer.id, customer.mobile),
    getPublicCatalogProducts(),
  ]);

  return (
    <CustomerAccountView
      customer={{
        id: customer.id,
        name: customer.name,
        mobile: customer.mobile,
        email: customer.email,
        savedAddress: customer.savedAddress || '',
        cityState: customer.cityState || 'Hyderabad, Telangana',
        pincode: customer.pincode || '',
      }}
      orders={orders}
      tickets={tickets}
      liveProducts={liveProducts}
    />
  );
}
