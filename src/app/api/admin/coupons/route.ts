import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { deleteCoupon, getAllCoupons, upsertCoupon } from '@/lib/inventory-store';

const couponSchema = z.object({
  code: z.string().min(2).max(24),
  discountType: z.enum(['flat', 'percent']),
  value: z.number().positive(),
  minOrder: z.number().min(0).default(0),
  active: z.boolean().default(true),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const coupons = await getAllCoupons();
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = couponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid coupon' }, { status: 400 });
    }
    const coupon = await upsertCoupon(parsed.data);
    return NextResponse.json({ success: true, coupon });
  } catch {
    return NextResponse.json({ error: 'Unable to save coupon' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  if (!code) return NextResponse.json({ error: 'code required' }, { status: 400 });
  await deleteCoupon(code);
  return NextResponse.json({ success: true });
}
