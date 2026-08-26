import { Event, IEvent } from '@/lib/db/models';
import { Reminder } from '@/lib/db/models';
import { User } from '@/lib/db/models';
import { createRemindersForEvent } from './reminder.service';
import { CreateEventInput, UpdateEventInput, EventQueryInput } from '@/lib/validation/event';
import { getPlanLimits, canCreateEvent, canCreateRecurringEvent } from '@/lib/constants/plans';
import { getDayBounds } from '@/lib/utils/date';
import mongoose from 'mongoose';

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
    userId: new mongoose.Types.ObjectId(userId),
    startAt: new Date(data.startAt),
    endAt: new Date(data.endAt),
    recurrenceExceptions: data.recurrenceExceptions?.map((d) => new Date(d)) || [],
  });

  if (data.reminders && data.reminders.length > 0) {
    await createRemindersForEvent(event._id.toString(), userId, data.reminders.map(r => ({ ...r, eventId: event._id.toString() })), new Date(data.startAt));
  }

  return event;
}

export async function getEventById(eventId: string, userId: string): Promise<IEvent | null> {
  return Event.findOne({ _id: eventId, userId }).lean();
}

export async function getEvents(userId: string, query: EventQueryInput): Promise<{ events: IEvent[]; total: number }> {
  const filter: Record<string, unknown> = { userId };
  
  if (query.start && query.end) {
    filter.startAt = { $gte: new Date(query.start), $lte: new Date(query.end) };
  }
  if (query.status) {
    filter.status = query.status;
  }
  if (query.category) {
    filter.category = query.category;
  }
  if (query.search) {
    filter.$or = [
      { title: { $regex: query.search, $options: 'i' } },
      { description: { $regex: query.search, $options: 'i' } },
    ];
  }

  const [events, total] = await Promise.all([
    Event.find(filter)
      .sort({ startAt: 1 })
      .skip(query.offset)
      .limit(query.limit)
      .lean(),
    Event.countDocuments(filter),
  ]);

  return { events, total };
}

export async function updateEvent(eventId: string, userId: string, data: UpdateEventInput): Promise<IEvent | null> {
  const updateData: Partial<IEvent> = { ...data };
  
  if (data.startAt) updateData.startAt = new Date(data.startAt);
  if (data.endAt) updateData.endAt = new Date(data.endAt);
  if (data.recurrenceExceptions) {
    updateData.recurrenceExceptions = data.recurrenceExceptions.map((d) => new Date(d));
  }

  const event = await Event.findOneAndUpdate(
    { _id: eventId, userId },
    updateData,
    { new: true }
  ).lean();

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
  ).lean();
}

export async function getUpcomingEvents(userId: string, limit = 10): Promise<IEvent[]> {
  return Event.find({
    userId,
    status: 'upcoming',
    startAt: { $gte: new Date() },
  })
    .sort({ startAt: 1 })
    .limit(limit)
    .lean();
}

export async function getTodayEvents(userId: string, timezone: string): Promise<IEvent[]> {
  const { start, end } = getDayBounds(new Date(), timezone);
  
  return Event.find({
    userId,
    status: 'upcoming',
    startAt: { $gte: start, $lte: end },
  })
    .sort({ startAt: 1 })
    .lean();
}

export async function getOverdueEvents(userId: string): Promise<IEvent[]> {
  return Event.find({
    userId,
    status: 'upcoming',
    endAt: { $lt: new Date() },
  })
    .sort({ endAt: 1 })
    .lean();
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

function getDayBounds(date: Date, timezone: string): { start: Date; end: Date } {
  const { startOfDay, endOfDay } = require('date-fns');
  const { toZonedTime, fromZonedTime } = require('date-fns-tz');
  
  const zoned = toZonedTime(date, timezone);
  return {
    start: fromZonedTime(startOfDay(zoned), timezone),
    end: fromZonedTime(endOfDay(zoned), timezone),
  };
}