import { format, parseISO, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addMinutes, isBefore, isAfter, isSameDay, differenceInMinutes } from 'date-fns';
import { toZonedTime, fromZonedTime, formatInTimeZone } from 'date-fns-tz';

export function toUTC(date: Date | string, timezone: string): Date {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return fromZonedTime(d, timezone);
}

export function fromUTC(date: Date | string, timezone: string): Date {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return toZonedTime(d, timezone);
}

export function formatInTimezone(date: Date | string, timezone: string, pattern: string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatInTimeZone(d, timezone, pattern);
}

export function formatDate(date: Date | string, timezone: string): string {
  return formatInTimezone(date, timezone, 'MMM d, yyyy');
}

export function formatTime(date: Date | string, timezone: string): string {
  return formatInTimezone(date, timezone, 'h:mm a');
}

export function formatDateTime(date: Date | string, timezone: string): string {
  return formatInTimezone(date, timezone, 'MMM d, yyyy h:mm a');
}

export function getDayBounds(date: Date | string, timezone: string): { start: Date; end: Date } {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const zoned = toZonedTime(d, timezone);
  return {
    start: fromZonedTime(startOfDay(zoned), timezone),
    end: fromZonedTime(endOfDay(zoned), timezone),
  };
}

export function getWeekBounds(date: Date | string, timezone: string): { start: Date; end: Date } {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const zoned = toZonedTime(d, timezone);
  return {
    start: fromZonedTime(startOfWeek(zoned, { weekStartsOn: 0 }), timezone),
    end: fromZonedTime(endOfWeek(zoned, { weekStartsOn: 0 }), timezone),
  };
}

export function getMonthBounds(date: Date | string, timezone: string): { start: Date; end: Date } {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const zoned = toZonedTime(d, timezone);
  return {
    start: fromZonedTime(startOfMonth(zoned), timezone),
    end: fromZonedTime(endOfMonth(zoned), timezone),
  };
}

export function addMinutesToDate(date: Date, minutes: number): Date {
  return addMinutes(date, minutes);
}

export function minutesUntil(target: Date, from: Date = new Date()): number {
  return Math.max(0, Math.ceil(differenceInMinutes(target, from)));
}

export function isToday(date: Date | string, timezone: string): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const now = new Date();
  return isSameDay(toZonedTime(d, timezone), toZonedTime(now, timezone));
}

export function isPast(date: Date | string): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isBefore(d, new Date());
}

export function isFuture(date: Date | string): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isAfter(d, new Date());
}

export const IANA_TIMEZONES = [
  'UTC',
  'Africa/Nouakchott',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Anchorage',
  'Pacific/Honolulu',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Rome',
  'Europe/Moscow',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Hong_Kong',
  'Australia/Sydney',
  'Australia/Melbourne',
  'Pacific/Auckland',
];