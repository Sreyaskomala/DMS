import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCustomerSession } from '@/lib/customer-auth';
import { commitAtomicDirectOrder, reconcilePaidOrder } from '@/lib/inventory-store';
import { calculateValidatedOrderPricing } from '@/lib/order-pricing';
import { evaluatePincodeDelivery } from '@/lib/pincode-serviceability';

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

    // Fallback atomic creation if worker switched in ephemeral mode before webhook hit
    const { lineItems, discountAmount, appliedCoupon, totalAmount, hasColdChain, hasRxRequired } =
      await calculateValidatedOrderPricing(parsed.data.items, parsed.data.couponCode, false);
    const quote = evaluatePincodeDelivery(parsed.data.pincode, hasColdChain);
    const customerSession = await getCustomerSession();
    const hasRxProof = Boolean(parsed.data.rxAttachment || parsed.data.rxNote?.trim());
    const orderId = `II-${Date.now().toString().slice(-6)}-${razorpay_payment_id.slice(-4).toUpperCase()}`;

    await commitAtomicDirectOrder({
      orderId,
      customerId: customerSession?.customerId,
      customerName: parsed.data.customerName,
      mobile: parsed.data.mobile,
      address: parsed.data.address,
      cityState: parsed.data.cityState,
      pincode: parsed.data.pincode,
      email: parsed.data.email || undefined,
      rxRequired: hasRxRequired,
      rxNote: parsed.data.rxNote || undefined,
      rxAttachment: parsed.data.rxAttachment || undefined,
      rxVerificationStatus: !hasRxRequired ? 'NOT_REQUIRED' : hasRxProof ? 'PENDING_RX' : 'ABSENT_RX',
      couponCode: appliedCoupon,
      discountAmount,
      paymentMethod: 'Razorpay Online (UPI / Card / NetBanking)',
      paymentStatus: 'PAID',
      razorpayOrderId: razorpay_order_id,
      paymentReference: razorpay_payment_id,
      fulfillmentStatus: 'NEW',
      totalAmount,
      deliveryEta: quote.etaLabel,
      dispatchWindow: quote.dispatchWindow,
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
      deliveryEta: quote.etaLabel,
      dispatchWindow: quote.dispatchWindow,
      items: lineItems,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Unable to verify payment.' },
      { status: 400 }
    );
  }
}
