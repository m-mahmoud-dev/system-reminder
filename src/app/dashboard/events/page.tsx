'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Filter, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EventList } from '@/components/events/EventList';
import { EventFilters } from '@/components/events/EventFilters';
import { EventModal } from '@/components/events/EventModal';
import { useEvents } from '@/hooks/useEvents';
import { useCategories } from '@/hooks/useCategories';
import { useAuth } from '@/hooks/useAuth';
import { IEvent } from '@/types';
import { Link } from 'next/link';
import { cn } from '@/lib/utils/cn';

export default function EventsPage() {
  const { user } = useAuth();
  const { events, isLoading, fetchEvents, deleteEvent, completeEvent, getCategories } = useEvents();
  const { categories } = useCategories();
  const [selectedEvent, setSelectedEvent] = useState<IEvent | null>(null);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all' as 'all' | 'upcoming' | 'completed' | 'cancelled',
    category: '',
    dateFrom: undefined as Date | undefined,
    dateTo: undefined as Date | undefined,
  });
  const [pagination, setPagination] = useState({ total: 0, offset: 0, limit: 20 });
  const [timezone, setTimezone] = useState('UTC');

  useEffect(() => {
    if (user) setTimezone(user.timezone);
  }, [user]);

  useEffect(() => {
    loadEvents();
  }, [filters, pagination.offset]);

  const loadEvents = async () => {
    try {
      const data = await fetchEvents({
        ...filters,
        limit: pagination.limit,
        offset: pagination.offset,
      });
      setPagination((prev) => ({ ...prev, total: data.total }));
    } catch (error) {
      console.error('Failed to load events:', error);
    }
  };

  const handleEventClick = (event: IEvent) => setSelectedEvent(event);

  const handleDelete = async (event: IEvent) => {
    await deleteEvent(event._id);
    loadEvents();
  };

  const handleComplete = async (event: IEvent) => {
    await completeEvent(event._id);
    loadEvents();
  };

  const handlePageChange = (newOffset: number) => {
    setPagination((prev) => ({ ...prev, offset: newOffset }));
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);
  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Events</h1>
          <p className="text-muted-foreground">Manage your events</p>
        </div>
        <Link href="/dashboard/events/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Event
          </Button>
        </Link>
      </div>

      <EventFilters
        filters={filters}
        onFiltersChange={setFilters}
        categories={categories}
        timezone={timezone}
      />

      <EventList
        events={events}
        timezone={timezone}
        onEventClick={handleEventClick}
        onEdit={(event) => { setSelectedEvent(event); /* navigate to edit */ }}
        onDelete={handleDelete}
        onComplete={handleComplete}
        isLoading={isLoading}
        emptyMessage="No events found matching your filters"
      />

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(pagination.offset - pagination.limit)}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(pagination.offset + pagination.limit)}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}

      <EventModal
        event={selectedEvent}
        timezone={timezone}
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onEdit={(event) => { setSelectedEvent(null); /* navigate to edit */ }}
        onDelete={async (event) => { await deleteEvent(event._id); setSelectedEvent(null); }}
        onComplete={async (event) => { await completeEvent(event._id); setSelectedEvent(null); }}
      />
    </div>
  );
}