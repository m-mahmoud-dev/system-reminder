'use client';

import { useState, useEffect } from 'react';
import { Plus, ChevronLeft, ChevronRight, Grid, LayoutList, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MonthView } from '@/components/calendar/MonthView';
import { WeekView } from '@/components/calendar/WeekView';
import { DayView } from '@/components/calendar/DayView';
import { CalendarHeader } from '@/components/calendar/CalendarHeader';
import { EventModal } from '@/components/events/EventModal';
import { useEvents } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';
import { IEvent } from '@/types';
import { Link } from 'next/link';
import { format, addMonths, subMonths, addWeeks, subWeeks, addDays, subDays } from 'date-fns';
import { cn } from '@/lib/utils/cn';

type ViewMode = 'month' | 'week' | 'day';

export default function CalendarPage() {
  const { user } = useAuth();
  const { events, isLoading, createEvent, updateEvent, deleteEvent, completeEvent } = useEvents();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [selectedEvent, setSelectedEvent] = useState<IEvent | null>(null);
  const [timezone, setTimezone] = useState('UTC');

  useEffect(() => {
    if (user) setTimezone(user.timezone);
  }, [user]);

  const navigate = (direction: 'prev' | 'next') => {
    setCurrentDate((prev) => {
      switch (viewMode) {
        case 'month':
          return direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1);
        case 'week':
          return direction === 'prev' ? subWeeks(prev, 1) : addWeeks(prev, 1);
        case 'day':
          return direction === 'prev' ? subDays(prev, 1) : addDays(prev, 1);
      }
    });
  };

  const goToToday = () => setCurrentDate(new Date());

  const handleEventClick = (event: IEvent) => setSelectedEvent(event);

  const handleCreateEvent = (date: Date) => {
    // Navigate to create event page with pre-filled date
  };

  const handleCloseModal = () => setSelectedEvent(null);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <CalendarHeader
          currentDate={currentDate}
          viewMode={viewMode}
          timezone={timezone}
          onViewChange={setViewMode}
          onDateChange={setCurrentDate}
          onToday={goToToday}
          onPrev={() => navigate('prev')}
          onNext={() => navigate('next')}
        />
        <div className="animate-pulse h-[600px] bg-muted rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <CalendarHeader
          currentDate={currentDate}
          viewMode={viewMode}
          timezone={timezone}
          onViewChange={setViewMode}
          onDateChange={setCurrentDate}
          onToday={goToToday}
          onPrev={() => navigate('prev')}
          onNext={() => navigate('next')}
        />
        <Link href="/dashboard/events/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Event
          </Button>
        </Link>
      </div>

      {viewMode === 'month' && (
        <MonthView
          events={events}
          selectedDate={currentDate}
          timezone={timezone}
          onDateSelect={setCurrentDate}
          onEventClick={handleEventClick}
          onCreateEvent={handleCreateEvent}
        />
      )}

      {viewMode === 'week' && (
        <WeekView
          events={events}
          selectedDate={currentDate}
          timezone={timezone}
          onDateSelect={setCurrentDate}
          onEventClick={handleEventClick}
        />
      )}

      {viewMode === 'day' && (
        <DayView
          events={events}
          selectedDate={currentDate}
          timezone={timezone}
          onDateSelect={setCurrentDate}
          onEventClick={handleEventClick}
        />
      )}

      <EventModal
        event={selectedEvent}
        timezone={timezone}
        isOpen={!!selectedEvent}
        onClose={handleCloseModal}
        onEdit={(event) => { handleCloseModal(); /* navigate to edit */ }}
        onDelete={async (event) => { await deleteEvent(event._id); handleCloseModal(); }}
        onComplete={async (event) => { await completeEvent(event._id); handleCloseModal(); }}
      />
    </div>
  );
}