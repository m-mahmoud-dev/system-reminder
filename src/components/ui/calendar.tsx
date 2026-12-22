'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils/cn';

interface CalendarProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'onSelect' | 'value'> {
  mode?: 'single';
  selected?: Date;
  onSelect?: (date: Date) => void;
  initialFocus?: boolean;
}

const Calendar = React.forwardRef<HTMLInputElement, CalendarProps>(
  ({ className, mode, selected, onSelect, initialFocus, ...props }, ref) => (
    <input
      ref={ref}
      type="date"
      autoFocus={initialFocus}
      className={cn('rounded-md border bg-background px-3 py-2 text-sm', className)}
      value={selected ? format(selected, 'yyyy-MM-dd') : ''}
      onChange={(e) => {
        if (e.target.value) onSelect?.(new Date(e.target.value + 'T00:00:00'));
      }}
      {...props}
    />
  )
);
Calendar.displayName = 'Calendar';

export { Calendar };
