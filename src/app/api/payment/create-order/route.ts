import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { calculateValidatedOrderPricing } from '@/lib/order-pricing';

const createOrderSchema = z.object({
  couponCode: z.string().optional(),
  items: z
    .array(
      z.object({
        id: z.string(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Cart is empty or invalid.' },
        { status: 400 }
      );
    }

    const { lineItems, discountAmount, appliedCoupon, totalAmount: amountInr } =
      await calculateValidatedOrderPricing(parsed.data.items, parsed.data.couponCode, true);

    const amountPaise = Math.round(amountInr * 100);
    const receipt = `II-${Date.now().toString().slice(-6)}-${crypto.randomInt(100, 999)}`;

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keyId && keySecret) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt,
          notes: {
            store: 'Insulin Inside',
            itemCount: String(lineItems.reduce((s, i) => s + i.quantity, 0)),
          },
        }),
      });

      const rzpData = await rzpRes.json();
      if (!rzpRes.ok) {
        return NextResponse.json(
          { success: false, error: rzpData?.error?.description || 'Failed to initiate Razorpay order.' },
          { status: 502 }
        );
      }

      return NextResponse.json({
        success: true,
        mode: 'razorpay',
        keyId,
        razorpayOrderId: rzpData.id,
        receipt,
        amount: amountPaise,
        amountInr,
        discountAmount,
        couponCode: appliedCoupon,
        currency: 'INR',
        items: lineItems,
      });
    }

    return NextResponse.json({
      success: true,
      mode: 'direct',
      receipt,
      amount: amountPaise,
      amountInr,
      discountAmount,
      couponCode: appliedCoupon,
      currency: 'INR',
      upiId: process.env.NEXT_PUBLIC_UPI_ID || 'insulininside@icici',
      merchantName: 'Insulin Inside',
      items: lineItems,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Unable to start payment.' },
      { status: 400 }
    );
  }
}
