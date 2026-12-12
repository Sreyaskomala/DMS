import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { reconcilePaidOrder } from '@/lib/inventory-store';

const verifySchema = z.object({
  razorpay_order_id: z.string().min(3),
  razorpay_payment_id: z.string().min(3),
  razorpay_signature: z.string().min(10),
});

export async function POST(request: Request) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { success: false, error: 'Razorpay verification is not configured on this deployment.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid verification payload.' },
        { status: 400 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return NextResponse.json(
        { success: false, error: 'Payment signature verification failed.' },
        { status: 400 }
      );
    }

    // Reconcile pending order idempotently first (so webhook + verify never double-charge or double-deduct stock)
    const reconciled = await reconcilePaidOrder({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });

    if (reconciled.order) {
      return NextResponse.json({
        success: true,
        orderId: reconciled.order.orderId,
        paymentStatus: reconciled.order.paymentStatus,
        paymentMethod: reconciled.order.paymentMethod,
        paymentReference: reconciled.order.paymentReference,
        discountAmount: reconciled.order.discountAmount,
        couponCode: reconciled.order.couponCode,
        totalAmount: reconciled.order.totalAmount,
        deliveryEta: reconciled.order.deliveryEta,
        dispatchWindow: reconciled.order.dispatchWindow,
        items: reconciled.order.items,
      });
    }

    // Never reconstruct a paid order from a second copy of the shopper's basket.
    return NextResponse.json({
      success: false,
      error: 'Order confirmation pending. Save your payment reference and contact support before paying again.',
    }, { status: 503 });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Payment confirmation unavailable. Save your payment reference and contact support before paying again.' },
      { status: 503 }
    );
  }
}
