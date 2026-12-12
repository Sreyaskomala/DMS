import { NextResponse } from 'next/server';
import { z } from 'zod';
import { evaluateCoupon, getPublicCatalogProducts } from '@/lib/inventory-store';

const schema = z.object({
  code: z.string().min(1),
  items: z.array(z.object({ id: z.string(), quantity: z.number().int().min(1).max(50) })).min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ valid: false, discountAmount: 0, message: 'Invalid request.' }, { status: 400 });
    }

    const catalog = await getPublicCatalogProducts();
    let subtotal = 0;
    for (const item of parsed.data.items) {
      const prod = catalog.find((p) => p.id === item.id);
      if (prod) subtotal += prod.price * item.quantity;
    }

    const result = await evaluateCoupon(parsed.data.code, subtotal);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ valid: false, discountAmount: 0, message: 'Coupon check failed.' }, { status: 400 });
  }
}
