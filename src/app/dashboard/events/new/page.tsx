'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EventForm } from '@/components/forms/EventForm';
import { useEvents } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

export default function NewEventPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { createEvent, isLoading: creating } = useEvents();
  const [timezone, setTimezone] = useState('UTC');

  useEffect(() => {
    if (user) setTimezone(user.timezone);
  }, [user]);

  const handleSubmit = async (data: any) => {
    try {
      await createEvent(data);
      router.push('/dashboard/events');
      router.refresh();
    } catch (error) {
      console.error('Failed to create event:', error);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={handleCancel}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Create Event</h1>
          <p className="text-muted-foreground">Add a new event to your calendar</p>
        </div>
      </div>

      <EventForm
        timezone={timezone}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={creating}
      />
    </div>
  );
}