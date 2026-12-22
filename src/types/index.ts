export interface IUser {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  timezone: string;
  plan: 'free' | 'pro';
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User extends IUser {}

export interface IEvent {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  startAt: string;
  endAt: string;
  timezone: string;
  location?: string;
  color: string;
  category: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  recurrenceRule?: string;
  recurrenceExceptions?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Event extends IEvent {}

export interface IReminder {
  _id: string;
  eventId: string;
  userId: string;
  offsetMinutes: number;
  type: 'in_app' | 'email' | 'push';
  triggerAt: string;
  sent: boolean;
  sentAt?: string;
  createdAt: string;
}

export interface Reminder extends IReminder {}

export interface INotification {
  _id: string;
  userId: string;
  eventId?: string;
  reminderId?: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface Notification extends INotification {}

export interface ICategory {
  _id: string;
  userId: string;
  name: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category extends ICategory {}

export interface ISubscription {
  _id: string;
  userId: string;
  plan: 'free' | 'pro';
  status: 'active' | 'canceled' | 'past_due';
  currentPeriodEnd: string;
  stripeSubscriptionId?: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription extends ISubscription {}

export interface EventStats {
  total: number;
  upcoming: number;
  completed: number;
  overdue: number;
  thisMonth: number;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
  details?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  events: T[];
  total: number;
}

export type CreateEventInput = {
  title: string;
  description?: string;
  startAt: string;
  endAt: string;
  timezone: string;
  location?: string;
  color?: string;
  category?: string;
  recurrenceRule?: string;
  recurrenceExceptions?: string[];
  reminders?: Array<{ offsetMinutes: number; type: 'in_app' | 'email' | 'push' }>;
};

export type UpdateEventInput = Partial<CreateEventInput> & { id: string };

export type EventQueryInput = {
  start?: string;
  end?: string;
  status?: 'upcoming' | 'completed' | 'cancelled';
  category?: string;
  search?: string;
  limit?: number;
  offset?: number;
};