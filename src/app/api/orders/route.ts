import { NextResponse } from 'next/server';
import { z } from 'zod';
import { ALL_STORE_PRODUCTS } from '@/lib/store-catalog';

const orderSchema = z.object({
  customerName: z.string().min(2),
  address: z.string().min(5),
  cityState: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/, 'PIN code must be 6 digits'),
  mobile: z.string().min(10),
  email: z.string().email().optional().or(z.literal('')),
  rxNote: z.string().optional(),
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

    const lineItems = parsed.data.items.map((reqItem) => {
      const product = ALL_STORE_PRODUCTS.find((p) => p.id === reqItem.id);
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
    const orderId = `II-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    // Forward order payload to configured Google Sheet or Webhook if present
    const webhookUrl = process.env.ORDER_WEBHOOK_URL;
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          ...parsed.data,
          items: lineItems,
          totalAmount,
          createdAt: new Date().toISOString(),
        }),
      }).catch(() => {});
    }

    const paymentStatus =
      parsed.data.paymentMethod === 'upi' ? 'UPI_PAYMENT_SUBMITTED' : 'PAY_ON_DELIVERY';

    return NextResponse.json({
      success: true,
      orderId,
      paymentStatus,
      paymentMethod:
        parsed.data.paymentMethod === 'upi' ? 'UPI Transfer (GPay / PhonePe / Paytm)' : 'Cash / UPI on Delivery',
      paymentReference: parsed.data.upiTxnRef?.trim() || undefined,
      totalAmount,
      items: lineItems,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Unable to process order.' },
      { status: 500 }
    );
  }
}
