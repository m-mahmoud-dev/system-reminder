'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

interface CalendarProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  mode?: 'single' | 'multiple' | 'range';
  selected?: Date | Date[] | { from: Date; to: Date };
  onSelect?: (date: Date | Date[] | { from: Date; to: Date }) => void;
  initialFocus?: boolean;
}

const Calendar = React.forwardRef<HTMLInputElement, CalendarProps>(
  ({ className, mode = 'single', selected, onSelect, initialFocus, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.value) {
        const date = new Date(e.target.value + 'T00:00:00');
        onSelect?.(date);
      }
    };

    const formatDateForInput = (date: Date | Date[] | { from: Date; to: Date } | undefined): string => {
      if (!date) return '';
      if (Array.isArray(date)) return date[0] ? date[0].toISOString().slice(0, 10) : '';
      if (date instanceof Date) return date.toISOString().slice(0, 10);
      if (date && typeof date === 'object' && 'from' in date) return date.from.toISOString().slice(0, 10);
      return '';
    };

    return (
      <input
        ref={ref}
        type="date"
        className={cn('rounded-md border bg-background px-3 py-2 text-sm', className)}
        value={formatDateForInput(selected)}
        onChange={handleChange}
        {...props}
      />
    );
  }
);
Calendar.displayName = 'Calendar';

export { Calendar };