import { z } from 'zod';

const eventFields = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional(),
  startAt: z.string().datetime('Invalid start date/time'),
  endAt: z.string().datetime('Invalid end date/time'),
  timezone: z.string().min(1, 'Timezone is required'),
  location: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').default('#3b82f6'),
  category: z.string().max(50).default('general'),
  recurrenceRule: z.string().optional(),
  recurrenceExceptions: z.array(z.string().datetime()).optional(),
  reminders: z.array(
    z.object({
      offsetMinutes: z.number().int().positive('Offset must be positive'),
      type: z.enum(['in_app', 'email', 'push']).default('in_app'),
    })
  ).optional(),
});

const endsAfterStart = {
  message: 'End time must be after start time',
  path: ['endAt'],
};

export const createEventSchema = eventFields.refine(
  (data) => new Date(data.startAt) < new Date(data.endAt),
  endsAfterStart
);

/** What the form holds: "2026-01-31T09:00" in the event's timezone. The API gets UTC times. */
export const eventFormSchema = eventFields
  .extend({
    startAt: z.string().min(1, 'Start is required'),
    endAt: z.string().min(1, 'End is required'),
  })
  .refine((data) => data.startAt < data.endAt, endsAfterStart);

export const updateEventSchema = z.object({
  id: z.string().min(1, 'Event ID is required'),
  title: z.string().min(1, 'Title is required').max(200).optional(),
  description: z.string().max(2000).optional(),
  startAt: z.string().datetime('Invalid start date/time').optional(),
  endAt: z.string().datetime('Invalid end date/time').optional(),
  timezone: z.string().min(1, 'Timezone is required').optional(),
  location: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').optional(),
  category: z.string().max(50).optional(),
  recurrenceRule: z.string().optional(),
  recurrenceExceptions: z.array(z.string().datetime()).optional(),
}).refine((data) => {
  if (data.startAt && data.endAt) {
    return new Date(data.startAt) < new Date(data.endAt);
  }
  return true;
}, {
  message: 'End time must be after start time',
  path: ['endAt'],
});

export const eventQuerySchema = z.object({
  start: z.string().datetime().optional(),
  end: z.string().datetime().optional(),
  status: z.enum(['upcoming', 'completed', 'cancelled']).optional(),
  category: z.string().optional(),
  search: z.string().optional(),
  limit: z.coerce.number().int().positive().max(500).default(50),
  offset: z.coerce.number().int().nonnegative().default(0),
});

export const completeEventSchema = z.object({
  id: z.string().min(1, 'Event ID is required'),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type EventQueryInput = z.infer<typeof eventQuerySchema>;
export type CompleteEventInput = z.infer<typeof completeEventSchema>;