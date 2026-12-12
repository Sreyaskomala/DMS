import { NextResponse } from 'next/server';
import { lookupCustomerOrders } from '@/lib/inventory-store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  if (q.trim().length < 4) {
    return NextResponse.json({ orders: [] });
  }
  const orders = await lookupCustomerOrders(q);
  // Mask street address for public lookup, keep safe delivery ETA/status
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
  return NextResponse.json({ orders: safeOrders });
}
