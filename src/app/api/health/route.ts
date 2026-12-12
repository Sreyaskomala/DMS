import { NextResponse } from 'next/server';
import { isAdminAuthConfigured } from '@/lib/admin-auth';
import { getPersistenceMode } from '@/lib/inventory-store';

export async function GET() {
  return NextResponse.json({
    ok: true,
    storage: getPersistenceMode(),
    razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    adminConfigured: isAdminAuthConfigured(),
    timestamp: new Date().toISOString(),
  });
}
