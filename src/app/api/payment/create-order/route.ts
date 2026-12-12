import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCustomerSession } from '@/lib/customer-auth';
import { createPendingGatewayOrder } from '@/lib/inventory-store';
import { calculateValidatedOrderPricing } from '@/lib/order-pricing';
import {
  detectPinCityMismatch,
  evaluatePincodeDelivery,
} from '@/lib/pincode-serviceability';

const createOrderSchema = z.object({
  customerName: z.string().min(2).optional(),
  address: z.string().min(5).optional(),
  cityState: z.string().min(2).optional(),
  pincode: z.string().regex(/^\d{6}$/, 'PIN code must be 6 digits').optional(),
  mobile: z.string().min(10).optional(),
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
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Cart or address is invalid.' },
        { status: 400 }
      );
    }

    const {
      lineItems,
      discountAmount,
      appliedCoupon,
      totalAmount: amountInr,
      hasColdChain,
      hasRxRequired,
    } = await calculateValidatedOrderPricing(parsed.data.items, parsed.data.couponCode, true);

    if (parsed.data.pincode) {
      const quote = evaluatePincodeDelivery(parsed.data.pincode, hasColdChain);
      if (!quote.serviceable) {
        return NextResponse.json(
          { success: false, error: quote.error || 'Delivery unavailable to this PIN.' },
          { status: 400 }
        );
      }
      if (parsed.data.cityState) {
        const conflict = detectPinCityMismatch(parsed.data.pincode, parsed.data.cityState);
        if (conflict) {
          return NextResponse.json({ success: false, error: conflict }, { status: 400 });
        }
      }
    }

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

      // Persist PENDING_PAYMENT order BEFORE launching Razorpay checkout so interrupted flows recover cleanly (C01)
      const customerSession = await getCustomerSession();
      const quote = parsed.data.pincode
        ? evaluatePincodeDelivery(parsed.data.pincode, hasColdChain)
        : null;
      const hasRxProof = Boolean(parsed.data.rxAttachment || parsed.data.rxNote?.trim());

      await createPendingGatewayOrder({
        orderId: receipt,
        customerId: customerSession?.customerId,
        customerName: parsed.data.customerName || 'Online Buyer',
        mobile: parsed.data.mobile || '',
        address: parsed.data.address || '',
        cityState: parsed.data.cityState || '',
        pincode: parsed.data.pincode || '',
        email: parsed.data.email || undefined,
        rxRequired: hasRxRequired,
        rxNote: parsed.data.rxNote || undefined,
        rxAttachment: parsed.data.rxAttachment || undefined,
        rxVerificationStatus: !hasRxRequired ? 'NOT_REQUIRED' : hasRxProof ? 'PENDING_RX' : 'ABSENT_RX',
        couponCode: appliedCoupon,
        discountAmount,
        paymentMethod: 'Razorpay Online (Pending)',
        paymentStatus: 'PENDING_PAYMENT',
        razorpayOrderId: rzpData.id,
        fulfillmentStatus: 'NEW',
        totalAmount: amountInr,
        deliveryEta: quote?.etaLabel,
        dispatchWindow: quote?.dispatchWindow,
        items: lineItems,
        createdAt: new Date().toISOString(),
      });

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
