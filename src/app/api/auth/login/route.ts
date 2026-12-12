import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  getAdminSession,
  isAdminAuthConfigured,
  signAdminToken,
  verifyAdminCredentials,
} from '@/lib/admin-auth';

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    email: session?.email ?? null,
    configured: isAdminAuthConfigured(),
  });
}

export async function POST(request: Request) {
  try {
    if (!isAdminAuthConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Admin login is not configured yet. Add ADMIN_PASSWORD in Vercel Environment Variables (and optional ADMIN_EMAIL).',
        },
        { status: 503 }
      );
    }

    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email?.trim() || '';
    const password = body.password || '';

    if (!verifyAdminCredentials(email, password)) {
      return NextResponse.json(
        { success: false, error: 'Invalid admin email or password.' },
        { status: 401 }
      );
    }

    const token = signAdminToken(email.toLowerCase());
    const response = NextResponse.json({ success: true, email: email.toLowerCase() });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid login payload.' }, { status: 400 });
  }
}
