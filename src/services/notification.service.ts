import { Notification, INotification } from '@/lib/db/models';
import mongoose from 'mongoose';

export interface NotificationPayload {
  userId: string;
  eventId?: string;
  reminderId?: string;
  title: string;
  message: string;
}

export async function createNotification(payload: NotificationPayload): Promise<INotification> {
  return Notification.create({
    userId: new mongoose.Types.ObjectId(payload.userId),
    eventId: payload.eventId ? new mongoose.Types.ObjectId(payload.eventId) : undefined,
    reminderId: payload.reminderId ? new mongoose.Types.ObjectId(payload.reminderId) : undefined,
    title: payload.title,
    message: payload.message,
    read: false,
  });
}

export async function getNotifications(userId: string, options: { read?: boolean; limit?: number } = {}): Promise<INotification[]> {
  const filter: Record<string, unknown> = { userId };
  if (options.read !== undefined) filter.read = options.read;
  
  return Notification.find(filter)
    .sort({ createdAt: -1 })
    .limit(options.limit || 50)
    .lean();
}

export async function getUnreadCount(userId: string): Promise<number> {
  return Notification.countDocuments({ userId, read: false });
}

export async function markAsRead(notificationId: string, userId: string): Promise<INotification | null> {
  return Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { read: true },
    { new: true }
  ).lean();
}

export async function markAllAsRead(userId: string): Promise<void> {
  await Notification.updateMany(
    { userId, read: false },
    { read: true }
  );
}

export async function deleteNotification(notificationId: string, userId: string): Promise<boolean> {
  const result = await Notification.deleteOne({ _id: notificationId, userId });
  return result.deletedCount > 0;
}