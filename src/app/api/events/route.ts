import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { createEventSchema, eventQuerySchema } from '@/lib/validation/event';
import { createEvent, getEvents, getUpcomingEvents, getTodayEvents, getOverdueEvents, getEventStats } from '@/services/event.service';
import { checkEventLimit } from '@/services/subscription.service';
import { getUserById } from '@/services/user.service';
import { TokenPayload } from '@/lib/auth/session';

type AuthRequest = NextRequest & { user: TokenPayload };

async function getHandler(request: AuthRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    
    const user = await getUserById(request.user.userId);
    const timezone = user?.timezone || 'UTC';
    
    if (action === 'upcoming') {
      const limit = parseInt(searchParams.get('limit') || '10');
      const events = await getUpcomingEvents(request.user.userId, limit);
      return NextResponse.json({ events });
    }
    
    if (action === 'today') {
      const events = await getTodayEvents(request.user.userId, timezone);
      return NextResponse.json({ events });
    }
    
    if (action === 'overdue') {
      const events = await getOverdueEvents(request.user.userId);
      return NextResponse.json({ events });
    }
    
    if (action === 'stats') {
      const stats = await getEventStats(request.user.userId);
      return NextResponse.json({ stats });
    }

    const validation = eventQuerySchema.safeParse(Object.fromEntries(searchParams));
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { events, total } = await getEvents(request.user.userId, validation.data);
    return NextResponse.json({ events, total });
  } catch (error) {
    console.error('Get events error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch events' },
      { status: 500 }
    );
  }
}

async function postHandler(request: AuthRequest) {
  try {
    const body = await request.json();
    const validation = createEventSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const limitCheck = await checkEventLimit(request.user.userId);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { error: `Event limit reached (${limitCheck.limit}). Upgrade to Pro for unlimited events.` },
        { status: 403 }
      );
    }

    const event = await createEvent(request.user.userId, validation.data);
    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    console.error('Create event error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create event' },
      { status: 500 }
    );
  }
}

export const GET = requireAuth(getHandler);
export const POST = requireAuth(postHandler);