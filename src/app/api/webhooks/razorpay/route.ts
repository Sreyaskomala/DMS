import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { reconcilePaidOrder } from '@/lib/inventory-store';

export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: 'Webhook configuration missing' }, { status: 503 });
  }

  const signature = request.headers.get('x-razorpay-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Missing signature header' }, { status: 400 });
  }

  const rawBody = await request.text();
  const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      id?: string;
      event?: string;
      payload?: {
        payment?: { entity?: { id?: string; order_id?: string } };
        order?: { entity?: { id?: string } };
      };
    };

    const eventId = request.headers.get('x-razorpay-event-id') || event.id;
    const paymentEntity = event.payload?.payment?.entity;
    const razorpayOrderId = paymentEntity?.order_id || event.payload?.order?.entity?.id;
    const razorpayPaymentId = paymentEntity?.id;

    if (
      (event.event === 'payment.captured' || event.event === 'order.paid') &&
      razorpayOrderId &&
      razorpayPaymentId
    ) {
      const reconciled = await reconcilePaidOrder({
        razorpayOrderId,
        razorpayPaymentId,
        eventId,
      });

      if (!reconciled.order) {
        console.error('Unmatched captured payment', razorpayOrderId);
        return NextResponse.json({ error: 'Order reconciliation pending' }, { status: 503 });
      }
      return NextResponse.json({
        received: true,
        verified: true,
        reconciled: Boolean(reconciled.order),
        alreadyReconciled: reconciled.alreadyReconciled,
        orderId: reconciled.order?.orderId ?? null,
      });
    }

    return NextResponse.json({ received: true, verified: true, event: event.event || 'ignored' });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Malformed webhook payload' }, { status: 400 });
    }
    console.error('Payment reconciliation failed', request.headers.get('x-razorpay-event-id'));
    return NextResponse.json({ error: 'Reconciliation pending' }, { status: 503 });
  }
}
