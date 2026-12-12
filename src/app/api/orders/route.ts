import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCustomerSession } from '@/lib/customer-auth';
import { recordStoreOrder } from '@/lib/inventory-store';
import { calculateValidatedOrderPricing } from '@/lib/order-pricing';

const orderSchema = z.object({
  customerName: z.string().min(2),
  address: z.string().min(5),
  cityState: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/, 'PIN code must be 6 digits'),
  mobile: z.string().min(10),
  email: z.string().email().optional().or(z.literal('')),
  rxNote: z.string().optional(),
  rxAttachment: z.string().max(1_500_000).optional(),
  couponCode: z.string().optional(),
  paymentMethod: z.enum(['upi', 'cod']).optional().default('cod'),
  upiTxnRef: z.string().optional(),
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
    const parsed = orderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid order details.' },
        { status: 400 }
      );
    }

    const { lineItems, discountAmount, appliedCoupon, totalAmount } =
      await calculateValidatedOrderPricing(parsed.data.items, parsed.data.couponCode, true);

    const customerSession = await getCustomerSession();
    const orderId = `II-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const paymentStatus =
      parsed.data.paymentMethod === 'upi' ? 'UPI_PAYMENT_SUBMITTED' : 'PAY_ON_DELIVERY';
    const paymentMethodLabel =
      parsed.data.paymentMethod === 'upi'
        ? 'UPI Transfer (GPay / PhonePe / Paytm)'
        : 'Cash / UPI on Delivery';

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
      paymentMethod: paymentMethodLabel,
      paymentStatus,
      paymentReference: parsed.data.upiTxnRef?.trim() || undefined,
      fulfillmentStatus: 'NEW',
      totalAmount,
      items: lineItems,
      createdAt: new Date().toISOString(),
    });

    const webhookUrl = process.env.ORDER_WEBHOOK_URL;
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          customerName: parsed.data.customerName,
          mobile: parsed.data.mobile,
          address: parsed.data.address,
          cityState: parsed.data.cityState,
          pincode: parsed.data.pincode,
          couponCode: appliedCoupon,
          discountAmount,
          paymentMethod: paymentMethodLabel,
          paymentStatus,
          items: lineItems,
          totalAmount,
          createdAt: new Date().toISOString(),
        }),
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      orderId,
      paymentStatus,
      paymentMethod: paymentMethodLabel,
      paymentReference: parsed.data.upiTxnRef?.trim() || undefined,
      discountAmount,
      couponCode: appliedCoupon,
      totalAmount,
      items: lineItems,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Unable to process order.' },
      { status: 400 }
    );
  }
}
