'use client';

import { useState } from 'react';
import { format, addDays, isSameDay } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';
import { IEvent } from '@/types';
import { formatInTimezone } from '@/lib/utils/date';

interface DayViewProps {
  events: IEvent[];
  selectedDate: Date;
  timezone: string;
  onDateSelect: (date: Date) => void;
  onEventClick: (event: IEvent) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function DayView({ events, selectedDate, timezone, onDateSelect, onEventClick }: DayViewProps) {
  const [currentDay, setCurrentDay] = useState(selectedDate);

  const prevDay = () => setCurrentDay((d) => addDays(d, -1));
  const nextDay = () => setCurrentDay((d) => addDays(d, 1));
  const goToToday = () => setCurrentDay(new Date());

  const dayEvents = events.filter((event) => {
    const eventDate = toZonedTime(new Date(event.startAt), timezone);
    return isSameDay(eventDate, currentDay);
  });

  const getEventPosition = (event: IEvent) => {
    const start = toZonedTime(new Date(event.startAt), timezone);
    const end = toZonedTime(new Date(event.endAt), timezone);
    const startHour = start.getHours() + start.getMinutes() / 60;
    const endHour = end.getHours() + end.getMinutes() / 60;
    const top = startHour * 60;
    const height = Math.max(30, (endHour - startHour) * 60);
    return { top, height };
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          {formatInTimezone(currentDay, timezone, 'EEEE, MMMM d, yyyy')}
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={prevDay}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={goToToday}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={nextDay}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse max-w-2xl mx-auto">
          <tbody>
            {HOURS.map((hour) => (
              <tr key={hour}>
                <td className="w-20 p-2 text-right text-sm text-muted-foreground border-b">
                  {format(new Date(2000, 0, 1, hour), 'h a')}
                </td>
                <td className="relative h-[60px] border-b p-1">
                  {dayEvents
                    .filter((event) => {
                      const { top, height } = getEventPosition(event);
                      return hour >= Math.floor(top / 60) && hour < Math.floor((top + height) / 60);
                    })
                    .map((event) => {
                      const { top, height } = getEventPosition(event);
                      const isFirstHour = hour === Math.floor(top / 60);
                      
                      if (!isFirstHour) return null;

                      return (
                        <div
                          key={event._id}
                          onClick={() => onEventClick(event)}
                          className={cn(
                            'absolute left-2 right-2 rounded px-2 py-1 text-sm cursor-pointer z-10',
                            'bg-background/90 text-foreground shadow-sm border'
                          )}
                          style={{
                            top: `${(top % 60)}px`,
                            height: `${height}px`,
                            borderLeft: `4px solid ${event.color}`,
                          }}
                        >
                          <div className="font-medium">{event.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {formatInTimezone(event.startAt, timezone, 'HH:mm')} - {formatInTimezone(event.endAt, timezone, 'HH:mm')}
                          </div>
                          {event.location && (
                            <div className="text-xs text-muted-foreground">📍 {event.location}</div>
                          )}
                        </div>
                      );
                    })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {dayEvents.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No events for this day</p>
        </div>
      )}
    </div>
  );
}