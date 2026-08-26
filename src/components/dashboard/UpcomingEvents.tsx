'use client';

import { format } from 'date-fns';
import { ChevronRight, Clock, MapPin, Tag } from 'lucide-react';
import { IEvent } from '@/types';
import { formatInTimezone } from '@/lib/utils/date';
import { cn } from '@/lib/utils/cn';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';

interface UpcomingEventsProps {
  events: IEvent[];
  timezone: string;
  onEventClick: (event: IEvent) => void;
  onViewAll: () => void;
}

export function UpcomingEvents({ events, timezone, onEventClick, onViewAll }: UpcomingEventsProps) {
  const upcomingEvents = events
    .filter((e) => e.status === 'upcoming' && new Date(e.startAt) > new Date())
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
    .slice(0, 5);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between p-4">
        <CardTitle className="text-lg">Upcoming Events</CardTitle>
        <Button variant="ghost" size="sm" onClick={onViewAll}>
          View all
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {upcomingEvents.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">
            No upcoming events
          </div>
        ) : (
          <div className="divide-y">
            {upcomingEvents.map((event) => (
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
                      {formatInTimezone(event.startAt, timezone, 'MMM d, h:mm a')}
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
                <span className="text-xs text-muted-foreground flex-shrink-0">
                  {formatDistanceToNow(new Date(event.startAt), { addSuffix: true })}
                </span>
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}