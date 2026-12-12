import crypto from 'node:crypto';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ received: true, verified: false }, { status: 200 });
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

  return NextResponse.json({ received: true, verified: true });
}
