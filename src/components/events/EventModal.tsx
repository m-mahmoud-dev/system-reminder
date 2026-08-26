'use client';

import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { X, Clock, MapPin, Tag, Calendar, CheckCircle2, Edit, Trash2 } from 'lucide-react';
import { IEvent } from '@/types';
import { formatInTimezone } from '@/lib/utils/date';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';

interface EventModalProps {
  event: IEvent | null;
  timezone: string;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (event: IEvent) => void;
  onDelete: (event: IEvent) => void;
  onComplete: (event: IEvent) => void;
}

export function EventModal({ event, timezone, isOpen, onClose, onEdit, onDelete, onComplete }: EventModalProps) {
  if (!event) return null;

  const eventDate = toZonedTime(new Date(event.startAt), timezone);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: event.color }}
                />
                {event.title}
              </DialogTitle>
              <DialogDescription>
                {formatInTimezone(event.startAt, timezone, 'EEEE, MMMM d, yyyy')}
              </DialogDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {event.description && (
            <div className="prose prose-sm max-w-none">
              <p className="text-muted-foreground">{event.description}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Time</p>
                <p className="font-medium">
                  {formatInTimezone(event.startAt, timezone, 'h:mm a')} - {formatInTimezone(event.endAt, timezone, 'h:mm a')}
                </p>
              </div>
            </div>

            {event.location && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="font-medium">{event.location}</p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Tag className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Category</p>
                <p className="font-medium">{event.category}</p>
              </div>
            </div>

            {event.recurrenceRule && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <span className="text-2xl">🔄</span>
                <div>
                  <p className="text-sm text-muted-foreground">Recurrence</p>
                  <p className="font-medium text-sm">Custom pattern</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">More actions</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => { onEdit(event); onClose(); }}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit event
                </DropdownMenuItem>
                {event.status !== 'completed' && (
                  <DropdownMenuItem onClick={() => { onComplete(event); onClose(); }}>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Mark complete
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { onDelete(event); onClose(); }} className="text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete event
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button onClick={onClose}>Close</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}