import { Reminder, IReminder } from '@/lib/db/models';
import { Event, IEvent } from '@/lib/db/models';
import { CreateReminderInput, UpdateReminderInput, ReminderQueryInput } from '@/lib/validation/reminder';
import { addMinutes } from 'date-fns';
import mongoose from 'mongoose';

export async function createRemindersForEvent(
  eventId: string,
  userId: string,
  reminders: CreateReminderInput[],
  eventStartAt: Date
): Promise<IReminder[]> {
  const reminderDocs = reminders.map((r) => ({
    eventId: new mongoose.Types.ObjectId(eventId),
    userId: new mongoose.Types.ObjectId(userId),
    offsetMinutes: r.offsetMinutes,
    type: r.type,
    triggerAt: addMinutes(eventStartAt, -r.offsetMinutes),
  }));

  return Reminder.insertMany(reminderDocs);
}

export async function createReminder(userId: string, data: CreateReminderInput): Promise<IReminder> {
  const event = await Event.findById(data.eventId).lean<IEvent>();
  if (!event || event.userId.toString() !== userId) {
    throw new Error('Event not found');
  }

  const reminder = await Reminder.create({
    ...data,
    eventId: new mongoose.Types.ObjectId(data.eventId),
    userId: new mongoose.Types.ObjectId(userId),
    triggerAt: addMinutes(new Date(event.startAt), -data.offsetMinutes),
  });

  return reminder;
}

/** Moves an event's reminders after its start time changed. */
export async function rescheduleReminders(event: IEvent): Promise<void> {
  const reminders = await Reminder.find({ eventId: event._id });
  for (const reminder of reminders) {
    reminder.triggerAt = addMinutes(new Date(event.startAt), -reminder.offsetMinutes);
    reminder.sent = reminder.triggerAt <= new Date();
    await reminder.save();
  }
}

export async function getRemindersByEvent(eventId: string, userId: string): Promise<IReminder[]> {
  return Reminder.find({ eventId, userId }).sort({ offsetMinutes: 1 }).lean<IReminder[]>();
}

export async function updateReminder(reminderId: string, userId: string, data: UpdateReminderInput): Promise<IReminder | null> {
  const reminder = await Reminder.findOne({ _id: reminderId, userId });
  if (!reminder) return null;

  if (data.offsetMinutes !== undefined) {
    const event = await Event.findById(reminder.eventId).lean<IEvent>();
    if (event) {
      reminder.triggerAt = addMinutes(new Date(event.startAt), -data.offsetMinutes);
    }
    reminder.offsetMinutes = data.offsetMinutes;
  }
  if (data.type !== undefined) {
    reminder.type = data.type;
  }

  await reminder.save();
  return reminder;
}

export async function deleteReminder(reminderId: string, userId: string): Promise<boolean> {
  const result = await Reminder.deleteOne({ _id: reminderId, userId });
  return result.deletedCount > 0;
}

export async function getDueReminders(limit = 100): Promise<IReminder[]> {
  return Reminder.find({
    sent: false,
    triggerAt: { $lte: new Date() },
  })
    .limit(limit)
    .lean<IReminder[]>();
}

export async function markReminderSent(reminderId: string): Promise<void> {
  await Reminder.findByIdAndUpdate(reminderId, {
    sent: true,
    sentAt: new Date(),
  });
}

export async function getRemindersByQuery(userId: string, query: ReminderQueryInput): Promise<IReminder[]> {
  const filter: Record<string, unknown> = { userId };
  if (query.eventId) filter.eventId = query.eventId;
  if (query.sent !== undefined) filter.sent = query.sent;
  
  return Reminder.find(filter).sort({ triggerAt: 1 }).lean<IReminder[]>();
}