import { NextResponse } from 'next/server';
import { getAllTickets, lookupCustomerOrders } from '@/lib/inventory-store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  if (q.length < 4) {
    return NextResponse.json({ orders: [], tickets: [] });
  }

  const [orders, allTickets] = await Promise.all([
    lookupCustomerOrders(q),
    getAllTickets(),
  ]);

  const lower = q.toLowerCase();
  const digits = q.replace(/\D/g, '').slice(-10);

  const safeOrders = orders.map((o) => ({
    orderId: o.orderId,
    customerName: o.customerName,
    cityState: o.cityState,
    pincode: o.pincode,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    fulfillmentStatus: o.fulfillmentStatus,
    totalAmount: o.totalAmount,
    items: o.items,
    createdAt: o.createdAt,
  }));

  const safeTickets = allTickets
    .filter(
      (t) =>
        t.ticketId.toLowerCase() === lower ||
        (digits.length >= 4 && t.phone.replace(/\D/g, '').endsWith(digits))
    )
    .map((t) => ({
      ticketId: t.ticketId,
      subject: t.subject,
      status: t.status,
      adminReply: t.adminReply || '',
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));

  return NextResponse.json({ orders: safeOrders, tickets: safeTickets });
}
