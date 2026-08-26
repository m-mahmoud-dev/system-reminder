import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { markAsRead, deleteNotification } from '@/services/notification.service';
import { TokenPayload } from '@/lib/auth/session';

type AuthRequest = NextRequest & { user: TokenPayload };

function getNotificationId(request: NextRequest): string {
  const pathname = request.nextUrl.pathname;
  const parts = pathname.split('/');
  return parts[parts.length - 1];
}

async function patchHandler(request: AuthRequest) {
  try {
    const id = getNotificationId(request);
    const notification = await markAsRead(id, request.user.userId);
    
    if (!notification) {
      return NextResponse.json(
        { error: 'Notification not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ notification });
  } catch (error) {
    console.error('Mark notification read error:', error);
    return NextResponse.json(
      { error: 'Failed to mark notification as read' },
      { status: 500 }
    );
  }
}

async function deleteHandler(request: AuthRequest) {
  try {
    const id = getNotificationId(request);
    const deleted = await deleteNotification(id, request.user.userId);
    
    if (!deleted) {
      return NextResponse.json(
        { error: 'Notification not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete notification error:', error);
    return NextResponse.json(
      { error: 'Failed to delete notification' },
      { status: 500 }
    );
  }
}

export const PATCH = requireAuth(patchHandler);
export const DELETE = requireAuth(deleteHandler);