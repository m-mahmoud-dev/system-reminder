'use client';

import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { Clock, MapPin, Tag, CheckCircle2, MoreHorizontal, Trash2, Edit } from 'lucide-react';
import { IEvent } from '@/types';
import { formatInTimezone } from '@/lib/utils/date';
import { cn } from '@/lib/utils/cn';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';

interface EventCardProps {
  event: IEvent;
  timezone: string;
  onClick: (event: IEvent) => void;
  onEdit: (event: IEvent) => void;
  onDelete: (event: IEvent) => void;
  onComplete: (event: IEvent) => void;
}

export function EventCard({ event, timezone, onClick, onEdit, onDelete, onComplete }: EventCardProps) {
  const eventDate = toZonedTime(new Date(event.startAt), timezone);
  const isTodayEvent = format(eventDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');

  return (
    <Card
      className={cn(
        'transition-colors hover:shadow-md cursor-pointer',
        event.status === 'completed' && 'opacity-60'
      )}
      onClick={() => onClick(event)}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div
            className="w-3 h-3 rounded-full mt-1.5 flex-shrink-0"
            style={{ backgroundColor: event.color }}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className={cn('font-medium truncate', event.status === 'completed' && 'line-through')}>
                {event.title}
              </h3>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEdit(event)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  {event.status !== 'completed' && (
                    <DropdownMenuItem onClick={() => onComplete(event)}>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Mark complete
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onDelete(event)} className="text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {event.description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{event.description}</p>
            )}

            <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {formatInTimezone(event.startAt, timezone, 'MMM d, h:mm a')} - {formatInTimezone(event.endAt, timezone, 'h:mm a')}
              </span>
              {event.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {event.location}
                </span>
              )}
              <span className={cn('flex items-center gap-1 px-2 py-0.5 rounded', isTodayEvent && 'bg-primary/10 text-primary')}>
                <Tag className="h-3.5 w-3.5" />
                {event.category}
              </span>
              {event.recurrenceRule && (
                <span className="flex items-center gap-1 text-xs">
                  🔄 Recurring
                </span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}