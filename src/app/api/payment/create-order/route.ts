import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getPublicCatalogProducts } from '@/lib/inventory-store';

const createOrderSchema = z.object({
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

    const catalog = await getPublicCatalogProducts();
    let amountInr = 0;
    const lineItems = parsed.data.items.map((reqItem) => {
      const product = catalog.find((p) => p.id === reqItem.id);
      if (!product) {
        throw new Error(`Unknown product: ${reqItem.id}`);
      }
      if ((product.stockQty ?? 0) < reqItem.quantity) {
        throw new Error(
          product.stockQty <= 0
            ? `${product.name} is currently out of stock.`
            : `Only ${product.stockQty} unit(s) left for ${product.name}.`
        );
      }
      const lineTotal = product.price * reqItem.quantity;
      amountInr += lineTotal;
      return {
        id: product.id,
        name: product.name,
        quantity: reqItem.quantity,
        unitPrice: product.price,
        lineTotal,
      };
    });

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
        currency: 'INR',
        items: lineItems,
      });
    }

    // Fallback when Razorpay keys are not yet configured in environment:
    // supports direct UPI payment + Pay on Delivery while keeping server-verified pricing.
    return NextResponse.json({
      success: true,
      mode: 'direct',
      receipt,
      amount: amountPaise,
      amountInr,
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
