import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getPublicCatalogProducts, recordStoreOrder } from '@/lib/inventory-store';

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

    const catalog = await getPublicCatalogProducts();
    const lineItems = parsed.data.items.map((reqItem) => {
      const product = catalog.find((p) => p.id === reqItem.id);
      if (!product) {
        throw new Error(`Unknown product: ${reqItem.id}`);
      }
      return {
        id: product.id,
        name: product.name,
        quantity: reqItem.quantity,
        unitPrice: product.price,
        lineTotal: product.price * reqItem.quantity,
      };
    });

    const totalAmount = lineItems.reduce((sum, line) => sum + line.lineTotal, 0);
    const orderId = `II-${Date.now().toString().slice(-6)}-${razorpay_payment_id.slice(-4).toUpperCase()}`;

    await recordStoreOrder({
      orderId,
      customerName: parsed.data.customerName,
      mobile: parsed.data.mobile,
      address: parsed.data.address,
      cityState: parsed.data.cityState,
      pincode: parsed.data.pincode,
      email: parsed.data.email || undefined,
      rxNote: parsed.data.rxNote || undefined,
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
