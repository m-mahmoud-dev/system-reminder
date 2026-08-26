'use client';

import { useState } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameDay, isSameMonth, isToday } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';
import { IEvent } from '@/types';
import { formatInTimezone } from '@/lib/utils/date';

interface MonthViewProps {
  events: IEvent[];
  selectedDate: Date;
  timezone: string;
  onDateSelect: (date: Date) => void;
  onEventClick: (event: IEvent) => void;
  onCreateEvent: (date: Date) => void;
}

export function MonthView({ events, selectedDate, timezone, onDateSelect, onEventClick, onCreateEvent }: MonthViewProps) {
  const [currentMonth, setCurrentMonth] = useState(selectedDate);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const days: Date[] = [];
  let day = calendarStart;
  while (day <= calendarEnd) {
    days.push(day);
    day = addDays(day, 1);
  }

  const eventsByDay = new Map<string, IEvent[]>();
  events.forEach((event) => {
    const eventDate = toZonedTime(new Date(event.startAt), timezone);
    const dayKey = format(eventDate, 'yyyy-MM-dd');
    if (!eventsByDay.has(dayKey)) {
      eventsByDay.set(dayKey, []);
    }
    eventsByDay.get(dayKey)!.push(event);
  });

  const prevMonth = () => setCurrentMonth((d) => addDays(d, -1));
  const nextMonth = () => setCurrentMonth((d) => addDays(d, 1));
  const goToToday = () => setCurrentMonth(new Date());

  const getDayEvents = (date: Date) => {
    const dayKey = format(date, 'yyyy-MM-dd');
    return eventsByDay.get(dayKey) || [];
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          {formatInTimezone(currentMonth, timezone, 'MMMM yyyy')}
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={prevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={goToToday}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
            {day}
          </div>
        ))}

        {days.map((date) => {
          const dayEvents = getDayEvents(date);
          const isCurrentMonth = isSameMonth(date, currentMonth);
          const isSelected = isSameDay(date, selectedDate);
          const isTodayDate = isToday(date);

          return (
            <button
              key={date.toISOString()}
              onClick={() => onDateSelect(date)}
              className={cn(
                'relative h-24 w-full p-1 text-left text-sm transition-colors',
                'hover:bg-accent',
                !isCurrentMonth && 'text-muted-foreground/50',
                isSelected && 'bg-primary text-primary-foreground',
                isTodayDate && !isSelected && 'bg-primary/10 font-medium',
                isTodayDate && isSelected && 'bg-primary text-primary-foreground'
              )}
            >
              <span className={cn('font-medium', isSelected && 'text-primary-foreground')}>
                {format(date, 'd')}
              </span>
              <div className="mt-1 space-y-1 max-h-[140px] overflow-hidden">
                {dayEvents.slice(0, 3).map((event) => (
                  <div
                    key={event._id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEventClick(event);
                    }}
                    className={cn(
                      'rounded px-1 py-0.5 text-xs truncate',
                      'bg-background/80 text-foreground'
                    )}
                    style={{ borderLeft: `3px solid ${event.color}` }}
                  >
                    {formatInTimezone(event.startAt, timezone, 'HH:mm')} {event.title}
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <div className="text-xs text-muted-foreground text-center">
                    +{dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}