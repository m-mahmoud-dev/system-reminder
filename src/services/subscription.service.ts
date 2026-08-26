import { Subscription, ISubscription } from '@/lib/db/models';
import { getPlanLimits, Plan } from '@/lib/constants/plans';
import mongoose from 'mongoose';

export async function getSubscription(userId: string): Promise<ISubscription | null> {
  return Subscription.findOne({ userId }).lean();
}

export async function getUserPlan(userId: string): Promise<Plan> {
  const subscription = await getSubscription(userId);
  return subscription?.plan || 'free';
}

export async function getUserLimits(userId: string) {
  const plan = await getUserPlan(userId);
  return getPlanLimits(plan);
}

export async function createOrUpdateSubscription(userId: string, plan: Plan): Promise<ISubscription | null> {
  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  return Subscription.findOneAndUpdate(
    { userId },
    {
      plan,
      status: 'active',
      currentPeriodEnd: periodEnd,
      cancelAtPeriodEnd: false,
    },
    { upsert: true, new: true }
  ).lean();
}

export async function cancelSubscription(userId: string): Promise<ISubscription | null> {
  return Subscription.findOneAndUpdate(
    { userId },
    { status: 'canceled', cancelAtPeriodEnd: true },
    { new: true }
  ).lean();
}

export async function checkEventLimit(userId: string): Promise<{ allowed: boolean; current: number; limit: number }> {
  const { Event } = await import('@/lib/db/models');
  const limits = await getUserLimits(userId);
  const current = await Event.countDocuments({ userId });
  
  return {
    allowed: limits.maxEvents === -1 || current < limits.maxEvents,
    current,
    limit: limits.maxEvents,
  };
}

export async function checkReminderLimit(userId: string, eventId: string): Promise<{ allowed: boolean; current: number; limit: number }> {
  const { Reminder } = await import('@/lib/db/models');
  const limits = await getUserLimits(userId);
  const current = await Reminder.countDocuments({ eventId });
  
  return {
    allowed: limits.maxRemindersPerEvent === -1 || current < limits.maxRemindersPerEvent,
    current,
    limit: limits.maxRemindersPerEvent,
  };
}

export async function checkRecurringLimit(userId: string): Promise<{ allowed: boolean; current: number; limit: number }> {
  const { Event } = await import('@/lib/db/models');
  const limits = await getUserLimits(userId);
  const current = await Event.countDocuments({ 
    userId, 
    recurrenceRule: { $exists: true, $ne: null } 
  });
  
  return {
    allowed: limits.maxRecurringEvents === -1 || current < limits.maxRecurringEvents,
    current,
    limit: limits.maxRecurringEvents,
  };
}