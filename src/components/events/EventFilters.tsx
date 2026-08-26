'use client';

import { useState, useEffect } from 'react';
import { Calendar, X, Filter, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils/cn';

interface EventFiltersProps {
  filters: {
    search: string;
    status: 'all' | 'upcoming' | 'completed' | 'cancelled';
    category: string;
    dateFrom: Date | undefined;
    dateTo: Date | undefined;
  };
  onFiltersChange: (filters: Partial<EventFiltersProps['filters']>) => void;
  categories: string[];
  timezone: string;
}

export function EventFilters({ filters, onFiltersChange, categories, timezone }: EventFiltersProps) {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState<'from' | 'to' | null>(null);

  return (
    <div className="flex flex-col sm:flex-row gap-4 p-4 bg-card border rounded-lg">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search events..."
          value={filters.search}
          onChange={(e) => onFiltersChange({ search: e.target.value })}
          className="pl-10"
        />
      </div>

      <Select
        value={filters.status}
        onValueChange={(value) => onFiltersChange({ status: value as EventFiltersProps['filters']['status'] })}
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
        onValueChange={(value) => onFiltersChange({ category: value === 'all' ? '' : value })}
      >
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="All categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All</SelectItem>
          {categories.map((cat) => (
            <SelectItem key={cat} value={cat}>
              {cat}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex items-center gap-2">
        <Popover open={isDatePickerOpen === 'from'} onOpenChange={(open) => setIsDatePickerOpen(open ? 'from' : null)}>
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
              onSelect={(date) => {
                if (date instanceof Date) {
                  onFiltersChange({ dateFrom: date });
                }
                setIsDatePickerOpen(null);
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>

        <span className="text-muted-foreground">-</span>

        <Popover open={isDatePickerOpen === 'to'} onOpenChange={(open) => setIsDatePickerOpen(open ? 'to' : null)}>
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
              onSelect={(date) => {
                if (date instanceof Date) {
                  onFiltersChange({ dateTo: date });
                }
                setIsDatePickerOpen(null);
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      {(filters.search || filters.status !== 'all' || filters.category || filters.dateFrom || filters.dateTo) && (
        <Button variant="ghost" size="icon" onClick={() => onFiltersChange({ search: '', status: 'all', category: '', dateFrom: undefined, dateTo: undefined })}>
          <X className="h-4 w-4" />
          <span className="sr-only">Clear filters</span>
        </Button>
      )}
    </div>
  );
}