'use client';

import { ChevronLeft, ChevronRight, Calendar, Grid, LayoutList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

type ViewMode = 'month' | 'week' | 'day';

interface CalendarHeaderProps {
  currentDate: Date;
  viewMode: ViewMode;
  timezone: string;
  onViewChange: (mode: ViewMode) => void;
  onDateChange: (date: Date) => void;
  onToday: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function CalendarHeader({
  currentDate,
  viewMode,
  timezone,
  onViewChange,
  onDateChange,
  onToday,
  onPrev,
  onNext,
}: CalendarHeaderProps) {
  const formatDate = (date: Date) => {
    switch (viewMode) {
      case 'month':
        return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: timezone });
      case 'week':
        const start = new Date(date);
        start.setDate(start.getDate() - start.getDay());
        const end = new Date(start);
        end.setDate(end.getDate() + 6);
        return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: timezone })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: timezone })}`;
      case 'day':
        return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: timezone });
    }
  };

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" onClick={onPrev}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={onToday}>
          Today
        </Button>
        <Button variant="outline" size="icon" onClick={onNext}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 text-center">
        <h2 className="text-xl font-semibold">{formatDate(currentDate)}</h2>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant={viewMode === 'month' ? 'default' : 'outline'}
          size="icon"
          onClick={() => onViewChange('month')}
        >
          <Grid className="h-4 w-4" />
        </Button>
        <Button
          variant={viewMode === 'week' ? 'default' : 'outline'}
          size="icon"
          onClick={() => onViewChange('week')}
        >
          <LayoutList className="h-4 w-4" />
        </Button>
        <Button
          variant={viewMode === 'day' ? 'default' : 'outline'}
          size="icon"
          onClick={() => onViewChange('day')}
        >
          <Calendar className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}