import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { getUserLimits } from '@/services/subscription.service';
import { TokenPayload } from '@/lib/auth/session';

type AuthRequest = NextRequest & { user: TokenPayload };

async function getHandler(request: AuthRequest) {
  try {
    const limits = await getUserLimits(request.user.userId);
    return NextResponse.json({ limits });
  } catch (error) {
    console.error('Get subscription error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscription' },
      { status: 500 }
    );
  }
}

export const GET = requireAuth(getHandler);