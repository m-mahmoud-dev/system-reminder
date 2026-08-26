'use client';

import { format, isToday } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { Clock, MapPin, Tag, CheckCircle2 } from 'lucide-react';
import { IEvent } from '@/types';
import { formatInTimezone } from '@/lib/utils/date';
import { cn } from '@/lib/utils/cn';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface TodayEventsProps {
  events: IEvent[];
  timezone: string;
  onEventClick: (event: IEvent) => void;
  onComplete: (event: IEvent) => void;
  onViewAll: () => void;
}

export function TodayEvents({ events, timezone, onEventClick, onComplete, onViewAll }: TodayEventsProps) {
  const todayEvents = events
    .filter((e) => {
      const eventDate = toZonedTime(new Date(e.startAt), timezone);
      return isToday(eventDate) && e.status === 'upcoming';
    })
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between p-4">
        <CardTitle className="text-lg">Today</CardTitle>
        <Button variant="ghost" size="sm" onClick={onViewAll}>
          View all
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {todayEvents.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">
            No events today 🎉
          </div>
        ) : (
          <div className="divide-y">
            {todayEvents.map((event) => (
              <button
                key={event._id}
                onClick={() => onEventClick(event)}
                className="w-full p-4 text-left hover:bg-accent/50 transition-colors flex items-start gap-3"
              >
                <div
                  className="w-3 h-3 rounded-full mt-1.5 flex-shrink-0"
                  style={{ backgroundColor: event.color }}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{event.title}</p>
                  <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {formatInTimezone(event.startAt, timezone, 'h:mm a')} - {formatInTimezone(event.endAt, timezone, 'h:mm a')}
                    </span>
                    {event.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {event.location}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Tag className="h-3.5 w-3.5" />
                      {event.category}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onComplete(event);
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                </Button>
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}