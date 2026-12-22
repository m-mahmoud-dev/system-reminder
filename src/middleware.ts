import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  accessTokenCookieOptions,
  createAccessToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '@/lib/auth/session';

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/api/auth/me',
  '/api/events',
  '/api/reminders',
  '/api/notifications',
  '/api/subscription',
  '/api/categories',
];

function getAccessToken(request: NextRequest): string | undefined {
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) return authHeader.slice(7);
  return request.cookies.get('accessToken')?.value;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.next();
  }

  const accessToken = getAccessToken(request);
  if (accessToken && (await verifyAccessToken(accessToken))) {
    return NextResponse.next();
  }

  // The access token lasts 15 minutes. While the refresh token is valid, renew it here so
  // the user stays logged in.
  const refreshToken = request.cookies.get('refreshToken')?.value;
  const session = refreshToken ? await verifyRefreshToken(refreshToken) : null;

  if (session?.type === 'refresh') {
    const renewed = await createAccessToken({
      userId: session.userId,
      email: session.email,
      plan: session.plan,
    });
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('authorization', `Bearer ${renewed}`);

    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.cookies.set('accessToken', renewed, accessTokenCookieOptions());
    return response;
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json(
      { error: 'Unauthorized', message: 'Authentication required' },
      { status: 401 }
    );
  }

  const loginUrl = new URL('/auth/login', request.url);
  loginUrl.searchParams.set('redirect', pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)',
  ],
};