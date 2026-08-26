'use client';

import { useState } from 'react';
import { format, startOfWeek, endOfWeek, addDays, addHours, isSameDay, isBefore, isAfter } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';
import { IEvent } from '@/types';
import { formatInTimezone } from '@/lib/utils/date';

interface WeekViewProps {
  events: IEvent[];
  selectedDate: Date;
  timezone: string;
  onDateSelect: (date: Date) => void;
  onEventClick: (event: IEvent) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function WeekView({ events, selectedDate, timezone, onDateSelect, onEventClick }: WeekViewProps) {
  const [currentWeek, setCurrentWeek] = useState(selectedDate);

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 0 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const eventsByDay = new Map<string, IEvent[]>();
  events.forEach((event) => {
    const eventDate = toZonedTime(new Date(event.startAt), timezone);
    const dayKey = format(eventDate, 'yyyy-MM-dd');
    if (!eventsByDay.has(dayKey)) {
      eventsByDay.set(dayKey, []);
    }
    eventsByDay.get(dayKey)!.push(event);
  });

  const prevWeek = () => setCurrentWeek((d) => addDays(d, -7));
  const nextWeek = () => setCurrentWeek((d) => addDays(d, 7));
  const goToToday = () => setCurrentWeek(new Date());

  const getDayEvents = (date: Date) => {
    const dayKey = format(date, 'yyyy-MM-dd');
    return eventsByDay.get(dayKey) || [];
  };

  const getEventPosition = (event: IEvent) => {
    const start = toZonedTime(new Date(event.startAt), timezone);
    const end = toZonedTime(new Date(event.endAt), timezone);
    const startHour = start.getHours() + start.getMinutes() / 60;
    const endHour = end.getHours() + end.getMinutes() / 60;
    const top = startHour * 60; // 60px per hour
    const height = Math.max(30, (endHour - startHour) * 60);
    return { top, height };
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          {formatInTimezone(weekStart, timezone, 'MMM d')} - {formatInTimezone(weekEnd, timezone, 'MMM d, yyyy')}
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={prevWeek}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={goToToday}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={nextWeek}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="w-20 p-2 text-right text-sm text-muted-foreground border-b">Time</th>
              {days.map((day) => (
                <th
                  key={day.toISOString()}
                  onClick={() => onDateSelect(day)}
                  className={cn(
                    'p-2 text-center text-sm font-medium border-b cursor-pointer',
                    isSameDay(day, new Date()) && 'bg-primary/10 text-primary',
                    isSameDay(day, selectedDate) && 'bg-primary text-primary-foreground'
                  )}
                >
                  <div>{format(day, 'EEE')}</div>
                  <div className="text-lg">{format(day, 'd')}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HOURS.map((hour) => (
              <tr key={hour}>
                <td className="w-20 p-1 text-right text-xs text-muted-foreground border-t">
                  {format(new Date(2000, 0, 1, hour), 'h a')}
                </td>
                {days.map((day) => {
                  const dayEvents = getDayEvents(day).filter((event) => {
                    const eventStart = toZonedTime(new Date(event.startAt), timezone);
                    const eventEnd = toZonedTime(new Date(event.endAt), timezone);
                    const eventHour = eventStart.getHours() + eventStart.getMinutes() / 60;
                    return eventHour <= hour && eventHour + (eventEnd.getHours() - eventStart.getHours() + (eventEnd.getMinutes() - eventStart.getMinutes()) / 60) > hour;
                  });

                  return (
                    <td
                      key={day.toISOString()}
                      className={cn(
                        'relative h-[60px] border-t border-r p-1',
                        isSameDay(day, new Date()) && 'bg-primary/5'
                      )}
                    >
                      {dayEvents.map((event) => {
                        const { top, height } = getEventPosition(event);
                        const isCurrentHour = hour === Math.floor(top / 60);
                        
                        if (!isCurrentHour) return null;

                        return (
                          <div
                            key={event._id}
                            onClick={(e) => {
                              e.stopPropagation();
                              onEventClick(event);
                            }}
                            className={cn(
                              'absolute left-1 right-1 rounded px-1 py-0.5 text-xs truncate cursor-pointer z-10',
                              'bg-background/90 text-foreground shadow-sm'
                            )}
                            style={{
                              top: `${(top % 60)}px`,
                              height: `${height}px`,
                              borderLeft: `3px solid ${event.color}`,
                            }}
                          >
                            {formatInTimezone(event.startAt, timezone, 'HH:mm')} {event.title}
                          </div>
                        );
                      })}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}