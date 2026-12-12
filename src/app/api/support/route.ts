import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCustomerSession } from '@/lib/customer-auth';
import { createSupportTicket } from '@/lib/inventory-store';

const ticketSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().min(10, 'Valid 10-digit mobile number is required'),
  email: z.string().email().optional().or(z.literal('')),
  orderId: z.string().optional(),
  subject: z.string().min(2),
  message: z.string().min(5, 'Please share brief details so our support desk can help'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ticketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid support request.' },
        { status: 400 }
      );
    }

    const session = await getCustomerSession();
    const ticketId = `TKT-${Date.now().toString().slice(-5)}-${crypto.randomInt(100, 999)}`;
    const now = new Date().toISOString();

    const saved = await createSupportTicket({
      ticketId,
      customerId: session?.customerId,
      name: parsed.data.name.trim(),
      phone: parsed.data.phone.trim(),
      email: parsed.data.email?.trim() || undefined,
      orderId: parsed.data.orderId?.trim() || undefined,
      subject: parsed.data.subject.trim(),
      message: parsed.data.message.trim(),
      status: 'OPEN',
      adminReply: '',
      createdAt: now,
      updatedAt: now,
    });

    const hook = process.env.SUPPORT_WEBHOOK_URL || process.env.ORDER_WEBHOOK_URL;
    if (hook) {
      await fetch(hook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'SUPPORT_TICKET', ...saved }),
      }).catch(() => {});
    }

    return NextResponse.json({ success: true, ticket: saved });
  } catch {
    return NextResponse.json({ success: false, error: 'Unable to log support ticket.' }, { status: 500 });
  }
}
