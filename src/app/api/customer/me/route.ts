import { NextResponse } from 'next/server';
import { getCustomerSession } from '@/lib/customer-auth';
import {
  findCustomerById,
  getCustomerOrders,
  getCustomerTickets,
  updateCustomerProfile,
} from '@/lib/inventory-store';

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, customer: null, orders: [], tickets: [] });
  }

  const customer = await findCustomerById(session.customerId);
  if (!customer) {
    return NextResponse.json({ authenticated: false, customer: null, orders: [], tickets: [] });
  }

  const [orders, tickets] = await Promise.all([
    getCustomerOrders(customer.id, customer.mobile),
    getCustomerTickets(customer.id, customer.mobile),
  ]);

  return NextResponse.json({
    authenticated: true,
    customer: {
      id: customer.id,
      name: customer.name,
      mobile: customer.mobile,
      email: customer.email,
      savedAddress: customer.savedAddress || '',
      cityState: customer.cityState || 'Hyderabad, Telangana',
      pincode: customer.pincode || '',
    },
    orders,
    tickets,
  });
}

export async function PATCH(request: Request) {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      savedAddress?: string;
      cityState?: string;
      pincode?: string;
    };
    const updated = await updateCustomerProfile(session.customerId, {
      ...(body.name ? { name: body.name.trim() } : {}),
      ...(body.savedAddress !== undefined ? { savedAddress: body.savedAddress.trim() } : {}),
      ...(body.cityState !== undefined ? { cityState: body.cityState.trim() } : {}),
      ...(body.pincode !== undefined ? { pincode: body.pincode.replace(/\D/g, '').slice(0, 6) } : {}),
    });

    if (!updated) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      customer: {
        id: updated.id,
        name: updated.name,
        mobile: updated.mobile,
        email: updated.email,
        savedAddress: updated.savedAddress || '',
        cityState: updated.cityState || '',
        pincode: updated.pincode || '',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Unable to update profile' }, { status: 400 });
  }
}
