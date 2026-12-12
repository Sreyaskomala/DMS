import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCustomerSession } from '@/lib/customer-auth';
import { recordStoreOrder } from '@/lib/inventory-store';
import { calculateValidatedOrderPricing } from '@/lib/order-pricing';

const verifySchema = z.object({
  razorpay_order_id: z.string().min(3),
  razorpay_payment_id: z.string().min(3),
  razorpay_signature: z.string().min(10),
  customerName: z.string().min(2),
  address: z.string().min(5),
  cityState: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/, 'PIN code must be 6 digits'),
  mobile: z.string().min(10),
  email: z.string().email().optional().or(z.literal('')),
  rxNote: z.string().optional(),
  rxAttachment: z.string().max(1_500_000).optional(),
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

    const { lineItems, discountAmount, appliedCoupon, totalAmount } =
      await calculateValidatedOrderPricing(parsed.data.items, parsed.data.couponCode, true);

    const customerSession = await getCustomerSession();
    const orderId = `II-${Date.now().toString().slice(-6)}-${razorpay_payment_id.slice(-4).toUpperCase()}`;

    await recordStoreOrder({
      orderId,
      customerId: customerSession?.customerId,
      customerName: parsed.data.customerName,
      mobile: parsed.data.mobile,
      address: parsed.data.address,
      cityState: parsed.data.cityState,
      pincode: parsed.data.pincode,
      email: parsed.data.email || undefined,
      rxNote: parsed.data.rxNote || undefined,
      rxAttachment: parsed.data.rxAttachment || undefined,
      couponCode: appliedCoupon,
      discountAmount,
      paymentMethod: 'Razorpay Online (UPI / Card / NetBanking)',
      paymentStatus: 'PAID',
      paymentReference: razorpay_payment_id,
      fulfillmentStatus: 'NEW',
      totalAmount,
      items: lineItems,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      orderId,
      paymentStatus: 'PAID',
      paymentMethod: 'Razorpay Online (UPI / Card / NetBanking)',
      paymentReference: razorpay_payment_id,
      discountAmount,
      couponCode: appliedCoupon,
      totalAmount,
      items: lineItems,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Unable to verify payment.' },
      { status: 400 }
    );
  }
}
