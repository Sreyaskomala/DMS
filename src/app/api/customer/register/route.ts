import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  CUSTOMER_COOKIE_NAME,
  hashPassword,
  signCustomerToken,
} from '@/lib/customer-auth';
import { createCustomer, findCustomerByEmailOrMobile } from '@/lib/inventory-store';

const registerSchema = z.object({
  name: z.string().min(2, 'Enter your full name'),
  mobile: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit mobile number'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse({
      ...body,
      mobile: String(body?.mobile || '').replace(/\D/g, '').slice(-10),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid registration inputs.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const mobile = parsed.data.mobile;

    const existingEmail = await findCustomerByEmailOrMobile(email);
    const existingMobile = await findCustomerByEmailOrMobile(mobile);
    if (existingEmail || existingMobile) {
      return NextResponse.json(
        { success: false, error: 'An account with this email or mobile already exists. Please sign in.' },
        { status: 409 }
      );
    }

    const customerId = `CUST-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
    const created = await createCustomer({
      id: customerId,
      name: parsed.data.name.trim(),
      mobile,
      email,
      passwordHash: hashPassword(parsed.data.password),
      savedAddress: '',
      cityState: 'Hyderabad, Telangana',
      pincode: '',
      createdAt: new Date().toISOString(),
    });

    const token = signCustomerToken(created.id, created.email);
    const response = NextResponse.json({
      success: true,
      customer: {
        id: created.id,
        name: created.name,
        mobile: created.mobile,
        email: created.email,
      },
    });

    response.cookies.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  } catch {
    return NextResponse.json({ success: false, error: 'Unable to register customer account.' }, { status: 500 });
  }
}
