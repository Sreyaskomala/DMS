import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin-auth';
import { getAllOrders, updateOrderStatus, type StoreOrderRecord } from '@/lib/inventory-store';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const orders = await getAllOrders();
  return NextResponse.json({ orders });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      orderId?: string;
      fulfillmentStatus?: StoreOrderRecord['fulfillmentStatus'];
    };
    if (!body.orderId || !body.fulfillmentStatus) {
      return NextResponse.json({ error: 'orderId and fulfillmentStatus required' }, { status: 400 });
    }
    const updated = await updateOrderStatus(body.orderId, body.fulfillmentStatus);
    if (!updated) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, order: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Status update rejected';
    return NextResponse.json({ error: msg }, { status: 409 });
  }
}
