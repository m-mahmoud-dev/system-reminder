'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, Edit, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EventModal } from '@/components/events/EventModal';
import { useEvents } from '@/hooks/useEvents';
import { useParams, useRouter } from 'next/navigation';
import { Link } from 'next/link';
import { cn } from '@/lib/utils/cn';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { getEvent, updateEvent, deleteEvent, completeEvent } = useEvents();
  const [event, setEvent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [timezone, setTimezone] = useState('UTC');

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
      await completeEvent(event._id);
      router.refresh();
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

      <EventModal
        event={event}
        timezone={timezone}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onEdit={() => router.push(`/dashboard/events/${event._id}/edit`)}
        onDelete={async () => { await handleDelete(); setShowModal(false); }}
        onComplete={async () => { await handleComplete(); setShowModal(false); }}
      />
    </div>
  );
}