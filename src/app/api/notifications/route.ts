import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { getNotifications, getUnreadCount } from '@/services/notification.service';
import { TokenPayload } from '@/lib/auth/session';

type AuthRequest = NextRequest & { user: TokenPayload };

async function getHandler(request: AuthRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const read = searchParams.get('read');
    const limit = parseInt(searchParams.get('limit') || '50');
    
    const notifications = await getNotifications(request.user.userId, {
      read: read !== null ? read === 'true' : undefined,
      limit,
    });

    const unreadCount = await getUnreadCount(request.user.userId);

    return NextResponse.json({ notifications, unreadCount });
  } catch (error) {
    console.error('Get notifications error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

export const GET = requireAuth(getHandler);