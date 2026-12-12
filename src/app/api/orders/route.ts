import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCustomerSession } from '@/lib/customer-auth';
import { commitAtomicDirectOrder } from '@/lib/inventory-store';
import { calculateValidatedOrderPricing } from '@/lib/order-pricing';
import {
  detectPinCityMismatch,
  evaluatePincodeDelivery,
} from '@/lib/pincode-serviceability';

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

    const {
      lineItems,
      discountAmount,
      appliedCoupon,
      totalAmount,
      hasColdChain,
      hasRxRequired,
    } = await calculateValidatedOrderPricing(parsed.data.items, parsed.data.couponCode, true);

    const quote = evaluatePincodeDelivery(parsed.data.pincode, hasColdChain);
    if (!quote.serviceable) {
      return NextResponse.json(
        { success: false, error: quote.error || 'Delivery not available to this PIN code.' },
        { status: 400 }
      );
    }

    const conflict = detectPinCityMismatch(parsed.data.pincode, parsed.data.cityState);
    if (conflict) {
      return NextResponse.json({ success: false, error: conflict }, { status: 400 });
    }

    const customerSession = await getCustomerSession();
    const orderId = `II-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const paymentStatus =
      parsed.data.paymentMethod === 'upi' ? 'UPI_PAYMENT_SUBMITTED' : 'PAY_ON_DELIVERY';
    const paymentMethodLabel =
      parsed.data.paymentMethod === 'upi'
        ? 'UPI Transfer (GPay / PhonePe / Paytm)'
        : 'Cash / UPI on Delivery';

    const hasRxProof = Boolean(parsed.data.rxAttachment || parsed.data.rxNote?.trim());
    const rxVerificationStatus = !hasRxRequired
      ? 'NOT_REQUIRED'
      : hasRxProof
      ? 'PENDING_RX'
      : 'ABSENT_RX';

    const committed = await commitAtomicDirectOrder({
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
      rxVerificationStatus,
      couponCode: appliedCoupon,
      discountAmount,
      paymentMethod: paymentMethodLabel,
      paymentStatus,
      paymentReference: parsed.data.upiTxnRef?.trim() || undefined,
      fulfillmentStatus: 'NEW',
      totalAmount,
      deliveryEta: quote.etaLabel,
      dispatchWindow: quote.dispatchWindow,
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
          customerName: committed.customerName,
          mobile: committed.mobile,
          cityState: committed.cityState,
          pincode: committed.pincode,
          totalAmount,
          items: lineItems,
          createdAt: committed.createdAt,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      orderId: committed.orderId,
      paymentStatus: committed.paymentStatus,
      paymentMethod: committed.paymentMethod,
      paymentReference: committed.paymentReference,
      discountAmount: committed.discountAmount,
      couponCode: committed.couponCode,
      totalAmount: committed.totalAmount,
      deliveryEta: committed.deliveryEta,
      dispatchWindow: committed.dispatchWindow,
      rxVerificationStatus: committed.rxVerificationStatus,
      items: committed.items,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to process order.';
    const isStockConflict = /stock|unit\(s\) left|inventory/i.test(msg);
    return NextResponse.json(
      { success: false, error: msg },
      { status: isStockConflict ? 409 : 400 }
    );
  }
}
