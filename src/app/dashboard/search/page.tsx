'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, X, Calendar, Tag, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { EventList } from '@/components/events/EventList';
import { useEvents } from '@/hooks/useEvents';
import { useCategories } from '@/hooks/useCategories';
import { useAuth } from '@/hooks/useAuth';
import { filtersToQuery } from '@/lib/utils/filters';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { cn } from '@/lib/utils/cn';

export default function SearchPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { events, isLoading, fetchEvents, deleteEvent, completeEvent } = useEvents();
  const { categories } = useCategories();
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    status: 'all' as 'all' | 'upcoming' | 'completed' | 'cancelled',
    category: '',
    dateFrom: undefined as Date | undefined,
    dateTo: undefined as Date | undefined,
  });
  const [isSearching, setIsSearching] = useState(false);
  const [timezone, setTimezone] = useState('UTC');

  useEffect(() => {
    if (user) setTimezone(user.timezone);
  }, [user]);

  const handleSearch = async () => {
    setIsSearching(true);
    try {
      await fetchEvents({
        ...filtersToQuery({ ...filters, search: searchQuery }),
        limit: 50,
      });
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery || filters.status !== 'all' || filters.category || filters.dateFrom || filters.dateTo) {
        handleSearch();
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, filters]);

  const hasActiveFilters = filters.status !== 'all' || filters.category || filters.dateFrom || filters.dateTo;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Search className="h-8 w-8" />
          Search Events
        </h1>
        <p className="text-muted-foreground">Find your events quickly</p>
      </div>

      <div className="bg-card border rounded-lg p-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search by title, description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 text-lg"
            autoFocus
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Select
            value={filters.status}
            onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value as typeof filters.status }))}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.category || 'all'}
            onValueChange={(value) => setFilters((prev) => ({ ...prev, category: value === 'all' ? '' : value }))}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="gap-1">
                  <Calendar className="h-4 w-4" />
                  {filters.dateFrom ? format(filters.dateFrom, 'MMM d') : 'From'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <CalendarComponent
                  mode="single"
                  selected={filters.dateFrom}
                  onSelect={(date) => setFilters((prev) => ({ ...prev, dateFrom: date }))}
                  initialFocus
                />
              </PopoverContent>
            </Popover>

            <span className="text-muted-foreground">-</span>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="gap-1">
                  <Calendar className="h-4 w-4" />
                  {filters.dateTo ? format(filters.dateTo, 'MMM d') : 'To'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <CalendarComponent
                  mode="single"
                  selected={filters.dateTo}
                  onSelect={(date) => setFilters((prev) => ({ ...prev, dateTo: date }))}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {hasActiveFilters && (
            <Button variant="ghost" size="icon" onClick={() => setFilters({ status: 'all', category: '', dateFrom: undefined, dateTo: undefined })}>
              <X className="h-4 w-4" />
              <span className="sr-only">Clear filters</span>
            </Button>
          )}
        </div>
      </div>

      <EventList
        events={events}
        timezone={timezone}
        onEventClick={(event) => router.push(`/dashboard/events/${event._id}`)}
        onEdit={(event) => router.push(`/dashboard/events/${event._id}/edit`)}
        onDelete={async (event) => { await deleteEvent(event._id); handleSearch(); }}
        onComplete={async (event) => { await completeEvent(event._id); handleSearch(); }}
        isLoading={isSearching}
        emptyMessage="No events found matching your search"
      />
    </div>
  );
}