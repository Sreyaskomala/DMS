import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { verifyOrderPrescription } from '@/lib/inventory-store';

const schema = z.object({
  orderId: z.string().min(3),
  decision: z.enum(['APPROVED', 'REJECTED']),
  reviewerName: z.string().min(2, 'Pharmacist name required'),
  notes: z.string().optional(),
});

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid Rx verification payload' },
        { status: 400 }
      );
    }

    const updated = await verifyOrderPrescription(
      parsed.data.orderId,
      parsed.data.decision,
      parsed.data.reviewerName,
      parsed.data.notes
    );
    if (!updated) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, order: updated });
  } catch {
    return NextResponse.json({ error: 'Could not save pharmacist verification' }, { status: 500 });
  }
}
