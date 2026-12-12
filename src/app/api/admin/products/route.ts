import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { getAllAdminProducts, upsertAdminProduct } from '@/lib/inventory-store';
import type { StoreProduct } from '@/lib/store-catalog';

const productInputSchema = z.object({
  id: z.string().min(2).max(80).optional(),
  name: z.string().min(2),
  brand: z.string().min(1),
  category: z.enum([
    'CGM Sensors',
    'Insulins',
    'Oral Diabetes Care',
    'Needles & Test Strips',
    'Insulin Coolers & Hypo Care',
  ]),
  target: z.enum(['Type 1 (T1D / TD1)', 'Type 2 (T2D)', 'Both T1D & T2D']),
  price: z.number().positive(),
  mrp: z.number().positive(),
  unitLabel: z.string().min(1),
  tagline: z.string().min(3),
  description: z.string().min(5),
  highlights: z.array(z.string()).default(['All Taxes & Shipping Included', '100% Genuine Sealed Pack']),
  prescriptionRequired: z.boolean().default(false),
  coldChain: z.boolean().default(false),
  storageTempRange: z.string().default('4°C–25°C / <30°C'),
  badge: z.string().optional(),
  wearDays: z.number().optional(),
  image: z.string().min(1),
  stockQty: z.number().int().min(0),
  listed: z.boolean().default(true),
  manufacturer: z.string().min(1),
  composition: z.string().min(1),
  seoKeywords: z.array(z.string()).default([]),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const products = await getAllAdminProducts();
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid product payload' },
        { status: 400 }
      );
    }

    const slugId =
      parsed.data.id?.trim() ||
      parsed.data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 60);

    const product: StoreProduct = {
      ...parsed.data,
      id: slugId,
      seoKeywords:
        parsed.data.seoKeywords.length > 0
          ? parsed.data.seoKeywords
          : [`${parsed.data.name} price India`, `${parsed.data.brand} diabetes`],
    };

    const saved = await upsertAdminProduct(product);
    revalidatePath('/');
    revalidatePath('/marketplace');
    revalidatePath(`/products/${saved.id}`);

    return NextResponse.json({ success: true, product: saved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to save product' },
      { status: 500 }
    );
  }
}
