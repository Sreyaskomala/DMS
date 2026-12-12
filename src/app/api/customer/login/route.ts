import { NextResponse } from 'next/server';
import {
  CUSTOMER_COOKIE_NAME,
  signCustomerToken,
  verifyPassword,
} from '@/lib/customer-auth';
import { findCustomerByEmailOrMobile } from '@/lib/inventory-store';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { identifier?: string; password?: string };
    const identifier = body.identifier?.trim() || '';
    const password = body.password || '';

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: 'Enter your Email / Mobile and Password.' },
        { status: 400 }
      );
    }

    const customer = await findCustomerByEmailOrMobile(identifier);
    if (!customer || !verifyPassword(password, customer.passwordHash)) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials. Please check your email/mobile and password.' },
        { status: 401 }
      );
    }

    const token = signCustomerToken(customer.id, customer.email);
    const response = NextResponse.json({
      success: true,
      customer: {
        id: customer.id,
        name: customer.name,
        mobile: customer.mobile,
        email: customer.email,
        savedAddress: customer.savedAddress,
        cityState: customer.cityState,
        pincode: customer.pincode,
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
    return NextResponse.json({ success: false, error: 'Login failed.' }, { status: 400 });
  }
}
