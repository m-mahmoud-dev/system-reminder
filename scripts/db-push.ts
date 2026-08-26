import connectDB from '@/lib/db/mongoose';
import { User, Event, Reminder, Notification, Subscription, Category } from '@/lib/db/models';

async function pushSchema() {
  try {
    await connectDB();
    console.log('Database connected. Mongoose models registered.');
    console.log('Models:', Object.keys({ User, Event, Reminder, Notification, Subscription, Category }));
    process.exit(0);
  } catch (error) {
    console.error('Failed to connect:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  pushSchema();
}

export { pushSchema };