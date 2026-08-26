import { z } from 'zod';

export const createReminderSchema = z.object({
  eventId: z.string().min(1, 'Event ID is required'),
  offsetMinutes: z.number().int().positive('Offset must be positive').max(10080), // max 1 week
  type: z.enum(['in_app', 'email', 'push']).default('in_app'),
});

export const updateReminderSchema = z.object({
  id: z.string().min(1, 'Reminder ID is required'),
  offsetMinutes: z.number().int().positive().max(10080).optional(),
  type: z.enum(['in_app', 'email', 'push']).optional(),
});

export const reminderQuerySchema = z.object({
  eventId: z.string().optional(),
  sent: z.coerce.boolean().optional(),
});

export type CreateReminderInput = z.infer<typeof createReminderSchema>;
export type UpdateReminderInput = z.infer<typeof updateReminderSchema>;
export type ReminderQueryInput = z.infer<typeof reminderQuerySchema>;