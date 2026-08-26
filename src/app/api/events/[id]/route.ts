import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { updateEventSchema, completeEventSchema } from '@/lib/validation/event';
import { getEventById, updateEvent, deleteEvent, completeEvent } from '@/services/event.service';
import { checkReminderLimit } from '@/services/subscription.service';
import { TokenPayload } from '@/lib/auth/session';

type AuthRequest = NextRequest & { user: TokenPayload };

function getEventId(request: NextRequest): string {
  const pathname = request.nextUrl.pathname;
  const parts = pathname.split('/');
  return parts[parts.length - 1];
}

async function getHandler(request: AuthRequest) {
  try {
    const id = getEventId(request);
    const event = await getEventById(id, request.user.userId);
    
    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ event });
  } catch (error) {
    console.error('Get event error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch event' },
      { status: 500 }
    );
  }
}

async function patchHandler(request: AuthRequest) {
  try {
    const id = getEventId(request);
    const body = await request.json();
    const validation = updateEventSchema.safeParse({ ...body, id });
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    if (body.reminders) {
      const limitCheck = await checkReminderLimit(request.user.userId, id);
      const newReminders = body.reminders.length;
      if (!limitCheck.allowed || limitCheck.current + newReminders > limitCheck.limit) {
        return NextResponse.json(
          { error: `Reminder limit reached (${limitCheck.limit} per event). Upgrade to Pro for more reminders.` },
          { status: 403 }
        );
      }
    }

    const event = await updateEvent(id, request.user.userId, validation.data);
    
    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ event });
  } catch (error) {
    console.error('Update event error:', error);
    return NextResponse.json(
      { error: 'Failed to update event' },
      { status: 500 }
    );
  }
}

async function deleteHandler(request: AuthRequest) {
  try {
    const id = getEventId(request);
    const deleted = await deleteEvent(id, request.user.userId);
    
    if (!deleted) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete event error:', error);
    return NextResponse.json(
      { error: 'Failed to delete event' },
      { status: 500 }
    );
  }
}

async function postHandler(request: AuthRequest) {
  try {
    const id = getEventId(request);
    const body = await request.json();
    const validation = completeEventSchema.safeParse({ ...body, id });
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const event = await completeEvent(id, request.user.userId);
    
    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ event });
  } catch (error) {
    console.error('Complete event error:', error);
    return NextResponse.json(
      { error: 'Failed to complete event' },
      { status: 500 }
    );
  }
}

export const GET = requireAuth(getHandler);
export const PATCH = requireAuth(patchHandler);
export const DELETE = requireAuth(deleteHandler);
export const POST = requireAuth(postHandler);