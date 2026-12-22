'use client';

import { IEvent } from '@/types';
import { EventCard } from './EventCard';
import { cn } from '@/lib/utils/cn';

interface EventListProps {
  events: IEvent[];
  timezone: string;
  onEventClick: (event: IEvent) => void;
  onEdit: (event: IEvent) => void;
  onDelete: (event: IEvent) => void;
  onComplete: (event: IEvent) => void;
  isLoading?: boolean;
  emptyMessage?: string;
}

export function EventList({ events, timezone, onEventClick, onEdit, onDelete, onComplete, isLoading, emptyMessage = 'No events found' }: EventListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="h-20 bg-muted rounded-lg" />
          </div>
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4')}>
      {events.map((event) => (
        <EventCard
          key={`${event._id}-${event.startAt}`}
          event={event}
          timezone={timezone}
          onClick={onEventClick}
          onEdit={onEdit}
          onDelete={onDelete}
          onComplete={onComplete}
        />
      ))}
    </div>
  );
}