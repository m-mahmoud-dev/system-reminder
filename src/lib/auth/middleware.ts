import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import { verifyAccessToken, type TokenPayload } from './session';

export async function authenticateRequest(request: NextRequest): Promise<TokenPayload | null> {
  // Only a signed token proves who the user is. src/middleware.ts puts one in this header
  // when it renews an expired access token.
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7)
    : request.cookies.get('accessToken')?.value;

  if (!token) return null;

  const payload = await verifyAccessToken(token);
  return payload?.type === 'access' ? payload : null;
}

export function requireAuth(
  handler: (request: NextRequest & { user: TokenPayload }) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const user = await authenticateRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Authentication required' },
        { status: 401 }
      );
    }

    await connectDB();

    // Attach user to request
    const authenticatedRequest = request as NextRequest & { user: TokenPayload };
    authenticatedRequest.user = user;
    
    return handler(authenticatedRequest);
  };
}

export function optionalAuth(
  handler: (request: NextRequest & { user?: TokenPayload }) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const user = await authenticateRequest(request);
    
    const authenticatedRequest = request as NextRequest & { user?: TokenPayload };
    if (user) {
      authenticatedRequest.user = user;
    }
    
    return handler(authenticatedRequest);
  };
}