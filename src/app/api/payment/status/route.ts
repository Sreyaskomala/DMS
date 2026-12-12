import { NextResponse } from 'next/server';
import { findOrderByIdOrRazorpayId } from '@/lib/inventory-store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('orderId') || searchParams.get('razorpayOrderId') || '';
  if (!id) {
    return NextResponse.json({ found: false }, { status: 400 });
  }
  const order = await findOrderByIdOrRazorpayId(id);
  if (!order) {
    return NextResponse.json({ found: false }, { status: 404 });
  }
  return NextResponse.json({
    found: true,
    order: {
      orderId: order.orderId,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      paymentReference: order.paymentReference,
      totalAmount: order.totalAmount,
      deliveryEta: order.deliveryEta,
      dispatchWindow: order.dispatchWindow,
      items: order.items,
      customerName: order.customerName,
      cityState: order.cityState,
      pincode: order.pincode,
    },
  });
}
