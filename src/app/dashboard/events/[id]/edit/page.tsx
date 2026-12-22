'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EventForm } from '@/components/forms/EventForm';
import { useEvents } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';
import { useParams, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

export default function EditEventPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { getEvent, updateEvent, isLoading: updating } = useEvents();
  const [event, setEvent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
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

  useEffect(() => {
    if (user) setTimezone(user.timezone);
  }, [user]);

  const handleSubmit = async (data: any) => {
    try {
      await updateEvent(event._id, data);
      router.push(`/dashboard/events/${event._id}`);
      router.refresh();
    } catch (error) {
      console.error('Failed to update event:', error);
    }
  };

  const handleCancel = () => {
    router.back();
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
        <Button variant="ghost" size="icon" onClick={handleCancel}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Edit Event</h1>
          <p className="text-muted-foreground">Update your event details</p>
        </div>
      </div>

      <EventForm
        timezone={timezone}
        initialData={event}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={updating}
      />
    </div>
  );
}