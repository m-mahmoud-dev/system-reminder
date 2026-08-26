import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { markAllAsRead } from '@/services/notification.service';
import { TokenPayload } from '@/lib/auth/session';

type AuthRequest = NextRequest & { user: TokenPayload };

async function postHandler(request: AuthRequest) {
  try {
    await markAllAsRead(request.user.userId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Mark all read error:', error);
    return NextResponse.json(
      { error: 'Failed to mark all as read' },
      { status: 500 }
    );
  }
}

export const POST = requireAuth(postHandler);