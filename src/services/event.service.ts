import { Event, IEvent } from '@/lib/db/models';
import { Reminder } from '@/lib/db/models';
import { User } from '@/lib/db/models';
import { createRemindersForEvent, rescheduleReminders } from './reminder.service';
import { CreateEventInput, UpdateEventInput, EventQueryInput } from '@/lib/validation/event';
import { getPlanLimits, canCreateEvent, canCreateRecurringEvent } from '@/lib/constants/plans';
import { getDayBounds } from '@/lib/utils/date';
import { expandRecurringEvent } from '@/lib/utils/recurrence';
import mongoose from 'mongoose';

/** Search text is matched as typed, so "(" or "*" can't break the query. */
function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function createEvent(userId: string, data: CreateEventInput): Promise<IEvent> {
  const userPlan = await getUserPlan(userId);
  const limits = getPlanLimits(userPlan);
  
  const eventCount = await Event.countDocuments({ userId });
  if (!canCreateEvent(userPlan, eventCount)) {
    throw new Error(`Event limit reached (${limits.maxEvents}). Upgrade to Pro for unlimited events.`);
  }

  if (data.recurrenceRule) {
    const recurringCount = await Event.countDocuments({ 
      userId, 
      recurrenceRule: { $exists: true, $ne: null } 
    });
    if (!canCreateRecurringEvent(userPlan, recurringCount)) {
      throw new Error(`Recurring event limit reached (${limits.maxRecurringEvents}). Upgrade to Pro for unlimited recurring events.`);
    }
  }

  const event = await Event.create({
    ...data,
    recurrenceRule: data.recurrenceRule || undefined,
    userId: new mongoose.Types.ObjectId(userId),
    startAt: new Date(data.startAt),
    endAt: new Date(data.endAt),
    recurrenceExceptions: data.recurrenceExceptions?.map((d) => new Date(d)) || [],
  });

  if (data.reminders && data.reminders.length > 0) {
    await createRemindersForEvent(String(event._id), userId, data.reminders.map(r => ({ ...r, eventId: String(event._id) })), new Date(data.startAt));
  }

  return event;
}

export async function getEventById(eventId: string, userId: string): Promise<IEvent | null> {
  return Event.findOne({ _id: eventId, userId }).lean<IEvent>();
}

export async function getEvents(userId: string, query: EventQueryInput): Promise<{ events: IEvent[]; total: number }> {
  const filter: Record<string, unknown> = { userId };
  
  if (query.status) {
    filter.status = query.status;
  }
  if (query.category) {
    filter.category = query.category;
  }
  if (query.search) {
    filter.$or = [
      { title: { $regex: escapeRegExp(query.search), $options: 'i' } },
      { description: { $regex: escapeRegExp(query.search), $options: 'i' } },
    ];
  }

  const start = query.start ? new Date(query.start) : undefined;
  const end = query.end ? new Date(query.end) : undefined;

  // For a fixed range (the calendar), repeating events appear once per occurrence.
  if (start && end) {
    const [single, recurring] = await Promise.all([
      Event.find({ ...filter, recurrenceRule: null, startAt: { $gte: start, $lte: end } }).lean<IEvent[]>(),
      Event.find({ ...filter, recurrenceRule: { $ne: null }, startAt: { $lte: end } }).lean<IEvent[]>(),
    ]);
    const all = [...single, ...recurring.flatMap((event) => expandRecurringEvent(event, start, end))].sort(
      (a, b) => a.startAt.getTime() - b.startAt.getTime()
    );
    return { events: all.slice(query.offset, query.offset + query.limit), total: all.length };
  }

  if (start) filter.startAt = { $gte: start };
  if (end) filter.startAt = { $lte: end };

  const [events, total] = await Promise.all([
    Event.find(filter)
      .sort({ startAt: 1 })
      .skip(query.offset)
      .limit(query.limit)
      .lean<IEvent[]>(),
    Event.countDocuments(filter),
  ]);

  return { events, total };
}

export async function updateEvent(eventId: string, userId: string, data: UpdateEventInput): Promise<IEvent | null> {
  const { id: _id, startAt, endAt, recurrenceExceptions, recurrenceRule, ...rest } = data;
  const updateData: mongoose.UpdateQuery<IEvent> = { ...rest };

  if (startAt) updateData.startAt = new Date(startAt);
  if (endAt) updateData.endAt = new Date(endAt);
  if (recurrenceExceptions) {
    updateData.recurrenceExceptions = recurrenceExceptions.map((d) => new Date(d));
  }
  // An empty rule means "does not repeat".
  if (recurrenceRule) updateData.recurrenceRule = recurrenceRule;
  else if (recurrenceRule === '') updateData.$unset = { recurrenceRule: 1 };

  const event = await Event.findOneAndUpdate(
    { _id: eventId, userId },
    updateData,
    { new: true }
  ).lean<IEvent>();

  if (event && startAt) await rescheduleReminders(event);

  return event;
}

export async function deleteEvent(eventId: string, userId: string): Promise<boolean> {
  const result = await Event.deleteOne({ _id: eventId, userId });
  if (result.deletedCount > 0) {
    await Reminder.deleteMany({ eventId });
    return true;
  }
  return false;
}

export async function completeEvent(eventId: string, userId: string): Promise<IEvent | null> {
  return Event.findOneAndUpdate(
    { _id: eventId, userId },
    { status: 'completed' },
    { new: true }
  ).lean<IEvent>();
}

export async function getUpcomingEvents(userId: string, limit = 10): Promise<IEvent[]> {
  return Event.find({
    userId,
    status: 'upcoming',
    startAt: { $gte: new Date() },
  })
    .sort({ startAt: 1 })
    .limit(limit)
    .lean<IEvent[]>();
}

export async function getTodayEvents(userId: string, timezone: string): Promise<IEvent[]> {
  const { start, end } = getDayBounds(new Date(), timezone);
  
  return Event.find({
    userId,
    status: 'upcoming',
    startAt: { $gte: start, $lte: end },
  })
    .sort({ startAt: 1 })
    .lean<IEvent[]>();
}

export async function getOverdueEvents(userId: string): Promise<IEvent[]> {
  return Event.find({
    userId,
    status: 'upcoming',
    endAt: { $lt: new Date() },
  })
    .sort({ endAt: 1 })
    .lean<IEvent[]>();
}

export async function getEventStats(userId: string): Promise<{
  total: number;
  upcoming: number;
  completed: number;
  overdue: number;
  thisMonth: number;
}> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const [total, upcoming, completed, overdue, thisMonth] = await Promise.all([
    Event.countDocuments({ userId }),
    Event.countDocuments({ userId, status: 'upcoming', startAt: { $gte: now } }),
    Event.countDocuments({ userId, status: 'completed' }),
    Event.countDocuments({ userId, status: 'upcoming', endAt: { $lt: now } }),
    Event.countDocuments({ 
      userId, 
      startAt: { $gte: startOfMonth, $lte: endOfMonth } 
    }),
  ]);

  return { total, upcoming, completed, overdue, thisMonth };
}

async function getUserPlan(userId: string): Promise<'free' | 'pro'> {
  const user = await User.findById(userId).select('plan').lean();
  return user?.plan || 'free';
}
