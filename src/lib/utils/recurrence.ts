import { RRule, RRuleSet, rrulestr, Frequency, Weekday } from 'rrule';
import { formatInTimeZone, fromZonedTime, toZonedTime } from 'date-fns-tz';

const WEEKDAY_MAP: Record<number, number> = {
  0: 0, // SU
  1: 1, // MO
  2: 2, // TU
  3: 3, // WE
  4: 4, // TH
  5: 5, // FR
  6: 6, // SA
};

export interface RecurrenceOptions {
  freq: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  interval?: number;
  byweekday?: number[]; // 0=SU, 1=MO, etc.
  bymonthday?: number;
  bymonth?: number;
  count?: number;
  until?: Date;
  timezone?: string;
}

export function createRRule(options: RecurrenceOptions, dtstart: Date): RRule {
  const ruleOptions: Record<string, unknown> = {
    freq: Frequency[options.freq as keyof typeof Frequency],
    dtstart,
    interval: options.interval || 1,
  };

  if (options.byweekday && options.byweekday.length > 0) {
    ruleOptions.byweekday = options.byweekday.map((d) => WEEKDAY_MAP[d] as any);
  }
  if (options.bymonthday) {
    ruleOptions.bymonthday = options.bymonthday;
  }
  if (options.bymonth) {
    ruleOptions.bymonth = options.bymonth;
  }
  if (options.count) {
    ruleOptions.count = options.count;
  }
  if (options.until) {
    ruleOptions.until = options.until;
  }

  return new RRule(ruleOptions);
}

export function parseRRule(rruleString: string): RRule | RRuleSet {
  return rrulestr(rruleString, { forceset: true });
}

export function getOccurrences(
  rruleString: string,
  start: Date,
  end: Date,
  timezone: string = 'UTC'
): Date[] {
  const rule = parseRRule(rruleString);
  const zonedStart = fromZonedTime(start, timezone);
  const zonedEnd = fromZonedTime(end, timezone);
  return rule.between(zonedStart, zonedEnd, true).map((d) => toZonedTime(d, timezone));
}

export function getNextOccurrences(rruleString: string, from: Date, count: number, timezone: string = 'UTC'): Date[] {
  const rule = parseRRule(rruleString);
  const zonedFrom = fromZonedTime(from, timezone);
  const results: Date[] = [];
  let current = zonedFrom;
  
  for (let i = 0; i < count; i++) {
    const next = rule.after(current, true);
    if (!next) break;
    results.push(toZonedTime(next, timezone));
    current = next;
  }
  return results;
}

export function rruleToString(rule: RRule): string {
  return rule.toString();
}

export const RECURRENCE_PRESETS = [
  { value: 'none', label: 'Does not repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekdays', label: 'Weekdays (Mon-Fri)' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
] as const;

export function presetToRRuleOptions(preset: string): Partial<RecurrenceOptions> | null {
  switch (preset) {
    case 'daily':
      return { freq: 'DAILY' };
    case 'weekdays':
      return { freq: 'WEEKLY', byweekday: [1, 2, 3, 4, 5] };
    case 'weekly':
      return { freq: 'WEEKLY' };
    case 'monthly':
      return { freq: 'MONTHLY' };
    case 'yearly':
      return { freq: 'YEARLY' };
    default:
      return null;
  }
}

interface RecurringEvent {
  startAt: Date;
  endAt: Date;
  timezone: string;
  recurrenceRule?: string;
  recurrenceExceptions?: Date[];
}

// Repeats are worked out in the event's local time, so a 09:00 event stays at 09:00 when the
// clocks change. rrule works in UTC, so local times are passed to it as if they were UTC.
const toLocalAsUTC = (date: Date, timezone: string) =>
  new Date(formatInTimeZone(date, timezone, "yyyy-MM-dd'T'HH:mm:ss'Z'"));
const fromLocalAsUTC = (date: Date, timezone: string) =>
  fromZonedTime(date.toISOString().slice(0, 19), timezone);

function eventRule(event: RecurringEvent): RRule {
  return new RRule({
    ...RRule.parseString(event.recurrenceRule!),
    dtstart: toLocalAsUTC(event.startAt, event.timezone),
  });
}

/** One copy of the event for each time it happens between start and end. */
export function expandRecurringEvent<T extends RecurringEvent>(event: T, start: Date, end: Date): T[] {
  const duration = event.endAt.getTime() - event.startAt.getTime();
  const skipped = new Set((event.recurrenceExceptions ?? []).map((date) => date.getTime()));

  return eventRule(event)
    .between(toLocalAsUTC(start, event.timezone), toLocalAsUTC(end, event.timezone), true)
    .map((date) => fromLocalAsUTC(date, event.timezone))
    .filter((startAt) => !skipped.has(startAt.getTime()))
    .map((startAt) => ({ ...event, startAt, endAt: new Date(startAt.getTime() + duration) }));
}

/** The first start time after the given moment, or null when the event has ended. */
export function nextOccurrenceAfter(event: RecurringEvent, after: Date): Date | null {
  const skipped = new Set((event.recurrenceExceptions ?? []).map((date) => date.getTime()));
  const rule = eventRule(event);
  let next = rule.after(toLocalAsUTC(after, event.timezone));
  while (next) {
    const startAt = fromLocalAsUTC(next, event.timezone);
    if (!skipped.has(startAt.getTime())) return startAt;
    next = rule.after(next);
  }
  return null;
}
