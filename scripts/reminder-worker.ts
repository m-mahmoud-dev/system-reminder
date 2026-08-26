import connectDB from '@/lib/db/mongoose';
import { Reminder, IReminder } from '@/lib/db/models';
import { Event } from '@/lib/db/models';
import { createNotification } from '@/services/notification.service';

interface LeanReminder extends Omit<IReminder, '_id' | 'eventId' | 'userId'> {
  _id: unknown;
  eventId: unknown;
  userId: unknown;
  offsetMinutes: number;
}

async function processReminders() {
  try {
    await connectDB();

    const dueReminders = await Reminder.find({
      sent: false,
      triggerAt: { $lte: new Date() },
    }).limit(100).lean<LeanReminder[]>();

    console.log(`Processing ${dueReminders.length} due reminders`);

    for (const reminder of dueReminders) {
      try {
        const event = await Event.findById(reminder.eventId).lean();
        if (!event) {
          console.warn(`Event ${reminder.eventId} not found for reminder ${reminder._id}`);
          await Reminder.findByIdAndUpdate(reminder._id, { sent: true, sentAt: new Date() });
          continue;
        }

        await createNotification({
          userId: reminder.userId.toString(),
          eventId: reminder.eventId.toString(),
          reminderId: reminder._id.toString(),
          title: 'Event Reminder',
          message: `${event.title} starts in ${formatReminderOffset(reminder.offsetMinutes)}`,
        });

        await Reminder.findByIdAndUpdate(reminder._id, { sent: true, sentAt: new Date() });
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