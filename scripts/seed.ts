import connectDB from '@/lib/db/mongoose';
import { User, Event, Category } from '@/lib/db/models';
import { hashPassword } from '@/lib/auth/password';
import { format, addDays, addHours } from 'date-fns';

async function seed() {
  try {
    await connectDB();

    // Create demo user
    const existingUser = await User.findOne({ email: 'demo@example.com' });
    let user;
    
    if (existingUser) {
      user = existingUser;
      console.log('Demo user already exists');
    } else {
      const passwordHash = await hashPassword('demo123456');
      user = await User.create({
        email: 'demo@example.com',
        passwordHash,
        name: 'Demo User',
        timezone: 'America/New_York',
        plan: 'free',
        emailVerified: true,
      });
      console.log('Created demo user');
    }

    // Seed default categories
    const defaultCategories = [
      { name: 'Personal', color: '#3b82f6' },
      { name: 'Work', color: '#ef4444' },
      { name: 'Health', color: '#22c55e' },
      { name: 'Finance', color: '#f59e0b' },
      { name: 'Social', color: '#8b5cf6' },
      { name: 'General', color: '#6b7280' },
    ];

    for (const cat of defaultCategories) {
      const exists = await Category.findOne({ userId: user._id, name: cat.name });
      if (!exists) {
        await Category.create({ userId: user._id, ...cat });
      }
    }
    console.log('Seeded categories');

    // Create sample events
    const sampleEvents = [
      {
        title: 'Team Standup',
        description: 'Daily standup meeting with the engineering team',
        startAt: new Date(),
        endAt: addHours(new Date(), 0.5),
        timezone: 'America/New_York',
        location: 'Conference Room A / Zoom',
        color: '#ef4444',
        category: 'Work',
        status: 'upcoming',
        reminders: [{ offsetMinutes: 15, type: 'in_app' }],
      },
      {
        title: 'Gym Session',
        description: 'Leg day workout',
        startAt: addHours(new Date(), 2),
        endAt: addHours(new Date(), 3.5),
        timezone: 'America/New_York',
        location: 'FitLife Gym',
        color: '#22c55e',
        category: 'Health',
        status: 'upcoming',
        reminders: [{ offsetMinutes: 30, type: 'in_app' }],
      },
      {
        title: 'Dinner with Sarah',
        description: 'Catch up dinner at the new Italian place',
        startAt: addDays(new Date(), 1),
        endAt: addHours(addDays(new Date(), 1), 2),
        timezone: 'America/New_York',
        location: 'Bella Italia Restaurant',
        color: '#8b5cf6',
        category: 'Social',
        status: 'upcoming',
        reminders: [{ offsetMinutes: 60, type: 'in_app' }],
      },
      {
        title: 'Quarterly Planning',
        description: 'Q1 planning session with stakeholders',
        startAt: addDays(new Date(), 3),
        endAt: addHours(addDays(new Date(), 3), 2),
        timezone: 'America/New_York',
        location: 'Main Conference Room',
        color: '#f59e0b',
        category: 'Work',
        status: 'upcoming',
        recurrenceRule: 'FREQ=MONTHLY;BYDAY=1MO',
        reminders: [{ offsetMinutes: 1440, type: 'in_app' }],
      },
      {
        title: 'Doctor Appointment',
        description: 'Annual checkup',
        startAt: addDays(new Date(), 7),
        endAt: addHours(addDays(new Date(), 7), 0.5),
        timezone: 'America/New_York',
        location: 'City Medical Center',
        color: '#ef4444',
        category: 'Health',
        status: 'upcoming',
        reminders: [{ offsetMinutes: 1440, type: 'in_app' }, { offsetMinutes: 60, type: 'in_app' }],
      },
    ];

    for (const eventData of sampleEvents) {
      const exists = await Event.findOne({ userId: user._id, title: eventData.title });
      if (!exists) {
        const { reminders, ...eventFields } = eventData;
        const event = await Event.create({ userId: user._id, ...eventFields });
        
        // Create reminders
        for (const reminder of reminders) {
          const triggerAt = new Date(eventFields.startAt.getTime() - reminder.offsetMinutes * 60 * 1000);
          await (await import('@/lib/db/models')).Reminder.create({
            eventId: event._id,
            userId: user._id,
            offsetMinutes: reminder.offsetMinutes,
            type: reminder.type,
            triggerAt,
          });
        }
      }
    }
    console.log('Seeded sample events');

    console.log('Seeding complete!');
    console.log('Demo login: demo@example.com / demo123456');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  seed();
}

export { seed };