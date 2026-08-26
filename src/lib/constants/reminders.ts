export const DEFAULT_REMINDER_PRESETS = [
  { label: '5 minutes before', offsetMinutes: 5, value: '5min' },
  { label: '10 minutes before', offsetMinutes: 10, value: '10min' },
  { label: '30 minutes before', offsetMinutes: 30, value: '30min' },
  { label: '1 hour before', offsetMinutes: 60, value: '1hour' },
  { label: '1 day before', offsetMinutes: 1440, value: '1day' },
] as const;

export type ReminderPreset = typeof DEFAULT_REMINDER_PRESETS[number];

export const REMINDER_TYPES = ['in_app', 'email', 'push'] as const;
export type ReminderType = typeof REMINDER_TYPES[number];

export function getReminderPresets() {
  return DEFAULT_REMINDER_PRESETS;
}

export function getReminderPresetByValue(value: string): ReminderPreset | undefined {
  return DEFAULT_REMINDER_PRESETS.find((p) => p.value === value);
}

export function formatReminderOffset(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} minute${minutes !== 1 ? 's' : ''} before`;
  }
  if (minutes < 1440) {
    const hours = minutes / 60;
    return `${hours} hour${hours !== 1 ? 's' : ''} before`;
  }
  const days = minutes / 1440;
  return `${days} day${days !== 1 ? 's' : ''} before`;
}