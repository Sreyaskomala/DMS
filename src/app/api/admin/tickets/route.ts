import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin-auth';
import {
  getAllTickets,
  updateSupportTicket,
  type SupportTicketRecord,
} from '@/lib/inventory-store';

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const tickets = await getAllTickets();
  return NextResponse.json({ tickets });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = (await request.json()) as {
      ticketId?: string;
      status?: SupportTicketRecord['status'];
      adminReply?: string;
    };
    if (!body.ticketId) {
      return NextResponse.json({ error: 'ticketId required' }, { status: 400 });
    }
    const updated = await updateSupportTicket(body.ticketId, {
      ...(body.status ? { status: body.status } : {}),
      ...(body.adminReply !== undefined ? { adminReply: body.adminReply } : {}),
    });
    if (!updated) return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    return NextResponse.json({ success: true, ticket: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update ticket' }, { status: 400 });
  }
}
