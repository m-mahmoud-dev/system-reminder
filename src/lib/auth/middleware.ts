import { NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken, type TokenPayload } from './session';

export async function authenticateRequest(request: NextRequest): Promise<TokenPayload | null> {
  // First check Authorization header
  const authHeader = request.headers.get('authorization');
  
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    const payload = await verifyAccessToken(token);
    if (payload) return payload;
  }

  // Then check middleware headers (set by Next.js middleware)
  const userId = request.headers.get('x-user-id');
  const email = request.headers.get('x-user-email');
  const plan = request.headers.get('x-user-plan') as 'free' | 'pro' | null;
  
  if (userId && email && plan) {
    return { userId, email, plan, type: 'access' };
  }

  return null;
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