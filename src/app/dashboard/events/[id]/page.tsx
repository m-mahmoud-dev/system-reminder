'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, Edit, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEvents } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';
import { formatInTimezone } from '@/lib/utils/date';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils/cn';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { getEvent, updateEvent, deleteEvent, completeEvent } = useEvents();
  const [event, setEvent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const timezone = user?.timezone ?? 'UTC';

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const data = await getEvent(params.id as string);
        if (data) {
          setEvent(data);
        } else {
          router.push('/dashboard/events');
        }
      } catch (error) {
        console.error('Failed to load event:', error);
        router.push('/dashboard/events');
      } finally {
        setIsLoading(false);
      }
    };
    loadEvent();
  }, [params.id, getEvent, router]);

  const handleDelete = async () => {
    if (!event) return;
    try {
      await deleteEvent(event._id);
      router.push('/dashboard/events');
    } catch (error) {
      console.error('Failed to delete event:', error);
    }
  };

  const handleComplete = async () => {
    if (!event) return;
    try {
      setEvent(await completeEvent(event._id));
    } catch (error) {
      console.error('Failed to complete event:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="animate-pulse h-8 bg-muted rounded w-1/3" />
        <div className="animate-pulse h-64 bg-muted rounded" />
      </div>
    );
  }

  if (!event) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{event.title}</h1>
          <p className="text-muted-foreground">Event details</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => router.push(`/dashboard/events/${event._id}/edit`)}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          {event.status !== 'completed' && (
            <Button variant="outline" onClick={handleComplete}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Complete
            </Button>
          )}
          <Button variant="outline" onClick={handleDelete} className="text-destructive hover:bg-destructive/10">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <dl className="bg-card border rounded-lg p-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
        {(
          [
            ['Starts', formatInTimezone(event.startAt, timezone, 'EEEE, MMMM d, yyyy, HH:mm')],
            ['Ends', formatInTimezone(event.endAt, timezone, 'EEEE, MMMM d, yyyy, HH:mm')],
            ['Status', event.status],
            ['Category', event.category],
            ['Location', event.location],
            ['Repeats', event.recurrenceRule],
            ['Description', event.description],
          ] as const
        )
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
      </dl>
    </div>
  );
}