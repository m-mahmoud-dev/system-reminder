import connectDB from '@/lib/db/mongoose';
import { Reminder, IReminder } from '@/lib/db/models';
import { Event, IEvent } from '@/lib/db/models';
import { nextOccurrenceAfter } from '@/lib/utils/recurrence';
import { addMinutes } from 'date-fns';
import { createNotification } from '@/services/notification.service';

async function processReminders() {
  try {
    await connectDB();

    const dueReminders = await Reminder.find({
      sent: false,
      triggerAt: { $lte: new Date() },
    }).limit(100).lean<IReminder[]>();

    console.log(`Processing ${dueReminders.length} due reminders`);

    for (const reminder of dueReminders) {
      try {
        const event = await Event.findById(reminder.eventId).lean<IEvent>();
        if (!event) {
          console.warn(`Event ${reminder.eventId} not found for reminder ${reminder._id}`);
          await Reminder.findByIdAndUpdate(reminder._id, { sent: true, sentAt: new Date() });
          continue;
        }

        await createNotification({
          userId: reminder.userId.toString(),
          eventId: reminder.eventId.toString(),
          reminderId: String(reminder._id),
          title: 'Event Reminder',
          message: `${event.title} starts in ${formatReminderOffset(reminder.offsetMinutes)}`,
        });

        // A repeating event keeps its reminder, moved to the next time the event happens.
        const thisStart = addMinutes(reminder.triggerAt, reminder.offsetMinutes);
        const from = new Date(Math.max(thisStart.getTime(), addMinutes(new Date(), reminder.offsetMinutes).getTime()));
        const nextStart = event.recurrenceRule ? nextOccurrenceAfter(event, from) : null;
        await Reminder.findByIdAndUpdate(
          reminder._id,
          nextStart
            ? { triggerAt: addMinutes(nextStart, -reminder.offsetMinutes), sentAt: new Date() }
            : { sent: true, sentAt: new Date() }
        );
        console.log(`Processed reminder ${reminder._id} for event ${event.title}`);
      } catch (error) {
        console.error(`Failed to process reminder ${reminder._id}:`, error);
      }
    }
  } catch (error) {
    console.error('Reminder worker error:', error);
  }
}

function formatReminderOffset(minutes: number): string {
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  if (minutes < 1440) return `${minutes / 60} hour${minutes / 60 !== 1 ? 's' : ''}`;
  return `${minutes / 1440} day${minutes / 1440 !== 1 ? 's' : ''}`;
}

// Run once if executed directly
if (require.main === module) {
  processReminders()
    .then(() => {
      console.log('Reminder processing complete');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Reminder worker failed:', error);
      process.exit(1);
    });
}

export { processReminders };