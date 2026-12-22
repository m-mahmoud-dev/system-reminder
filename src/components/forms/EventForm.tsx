'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { eventFormSchema, CreateEventInput } from '@/lib/validation/event';
import { DEFAULT_REMINDER_PRESETS } from '@/lib/constants/reminders';
import { EVENT_COLORS } from '@/lib/utils/colors';
import { format } from 'date-fns';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';
import { IANA_TIMEZONES } from '@/lib/utils/date';
import { Calendar } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils/cn';

interface EventFormProps {
  initialData?: Partial<CreateEventInput>;
  /** The user's timezone, used for new events. */
  timezone: string;
  onSubmit: (data: CreateEventInput) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const LOCAL_FORMAT = "yyyy-MM-dd'T'HH:mm";

const RECURRENCE_OPTIONS = [
  { rule: 'FREQ=DAILY', label: 'Daily' },
  { rule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', label: 'Weekdays (Mon-Fri)' },
  { rule: 'FREQ=WEEKLY', label: 'Weekly' },
  { rule: 'FREQ=MONTHLY', label: 'Monthly' },
  { rule: 'FREQ=YEARLY', label: 'Yearly' },
];

function toFormValues(initialData: Partial<CreateEventInput> | undefined, userTimezone: string): CreateEventInput {
  const timezone = initialData?.timezone || userTimezone;
  const now = Date.now();
  return {
    title: '',
    description: '',
    location: '',
    color: '#3b82f6',
    category: 'general',
    recurrenceRule: '',
    reminders: [{ offsetMinutes: 30, type: 'in_app' }],
    ...initialData,
    timezone,
    startAt: formatInTimeZone(initialData?.startAt ?? now, timezone, LOCAL_FORMAT),
    endAt: formatInTimeZone(initialData?.endAt ?? now + 3600000, timezone, LOCAL_FORMAT),
  };
}

export function EventForm({ initialData, timezone, onSubmit, onCancel, isLoading }: EventFormProps) {
  const form = useForm<CreateEventInput>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: toFormValues(initialData, timezone),
  });

  // The event and the user's timezone can arrive after the first render.
  useEffect(() => {
    form.reset(toFormValues(initialData, timezone));
  }, [initialData, timezone, form]);

  const onFormSubmit = form.handleSubmit(async (data) => {
    await onSubmit({
      ...data,
      startAt: fromZonedTime(data.startAt, data.timezone).toISOString(),
      endAt: fromZonedTime(data.endAt, data.timezone).toISOString(),
    });
  });

  const reminders = form.watch('reminders');
  const recurrenceRule = form.watch('recurrenceRule');

  return (
    <form onSubmit={onFormSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          placeholder="Event title"
          {...form.register('title')}
          maxLength={200}
        />
        {form.formState.errors.title && (
          <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Add details..."
          {...form.register('description')}
          maxLength={2000}
          rows={3}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startAt">Start *</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal"
                type="button"
              >
                <Calendar className="mr-2 h-4 w-4" />
                {form.watch('startAt') ? format(new Date(form.watch('startAt')), 'MMM d, yyyy HH:mm') : 'Select date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <input
                type="datetime-local"
                className="p-2"
                value={form.watch('startAt')}
                onChange={(e) => form.setValue('startAt', e.target.value)}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <Label htmlFor="endAt">End *</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal"
                type="button"
              >
                <Calendar className="mr-2 h-4 w-4" />
                {form.watch('endAt') ? format(new Date(form.watch('endAt')), 'MMM d, yyyy HH:mm') : 'Select date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <input
                type="datetime-local"
                className="p-2"
                value={form.watch('endAt')}
                onChange={(e) => form.setValue('endAt', e.target.value)}
              />
            </PopoverContent>
          </Popover>
          {form.formState.errors.endAt && (
            <p className="text-sm text-destructive">{form.formState.errors.endAt.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="timezone">Timezone *</Label>
        <Select
          value={form.watch('timezone')}
          onValueChange={(value) => form.setValue('timezone', value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select timezone" />
          </SelectTrigger>
          <SelectContent>
            {IANA_TIMEZONES.map((tz) => (
              <SelectItem key={tz} value={tz}>
                {tz}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          placeholder="Location (optional)"
          {...form.register('location')}
          maxLength={500}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="color">Color</Label>
          <div className="flex flex-wrap gap-2">
            {EVENT_COLORS.map((color) => (
              <button
                key={color.value}
                type="button"
                onClick={() => form.setValue('color', color.value)}
                className={cn(
                  'w-8 h-8 rounded-full border-2 transition-all',
                  form.watch('color') === color.value
                    ? 'border-primary scale-110'
                    : 'border-transparent hover:border-muted'
                )}
                style={{ backgroundColor: color.value }}
                aria-label={color.name}
              />
            ))}
          </div>
          <Input
            type="hidden"
            {...form.register('color')}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            placeholder="Category"
            {...form.register('category')}
            maxLength={50}
            list="categories"
          />
          <datalist id="categories">
            <option value="Personal" />
            <option value="Work" />
            <option value="Health" />
            <option value="Finance" />
            <option value="Social" />
            <option value="General" />
          </datalist>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Recurrence</Label>
        <Select
          value={recurrenceRule || 'none'}
          onValueChange={(value) => form.setValue('recurrenceRule', value === 'none' ? '' : value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Does not repeat" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Does not repeat</SelectItem>
            {RECURRENCE_OPTIONS.map(({ rule, label }) => (
              <SelectItem key={rule} value={rule}>{label}</SelectItem>
            ))}
            {recurrenceRule && !RECURRENCE_OPTIONS.some(({ rule }) => rule === recurrenceRule) && (
              <SelectItem value={recurrenceRule}>Custom</SelectItem>
            )}
          </SelectContent>
        </Select>
        {recurrenceRule && recurrenceRule !== 'none' && (
          <p className="text-sm text-muted-foreground">
            This event will repeat.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Reminders</Label>
        <div className="space-y-2">
          {reminders?.map((reminder, index) => (
            <div key={index} className="flex items-center gap-2">
              <Select
                value={reminder.offsetMinutes.toString()}
                onValueChange={(value) => form.setValue(`reminders.${index}.offsetMinutes`, parseInt(value))}
              >
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Select reminder" />
                </SelectTrigger>
                <SelectContent>
                  {DEFAULT_REMINDER_PRESETS.map((preset) => (
                    <SelectItem key={preset.value} value={preset.offsetMinutes.toString()}>
                      {preset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={reminder.type}
                onValueChange={(value) => form.setValue(`reminders.${index}.type`, value as 'in_app' | 'email' | 'push')}
              >
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_app">In-app</SelectItem>
                </SelectContent>
              </Select>
              {reminders && reminders.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    const current = form.getValues('reminders') || [];
                    current.splice(index, 1);
                    form.setValue('reminders', current);
                  }}
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </Button>
              )}
            </div>
          ))}
          {reminders && reminders.length < 10 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => form.setValue('reminders', [...(reminders || []), { offsetMinutes: 30, type: 'in_app' }])}
            >
              Add reminder
            </Button>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : initialData ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}