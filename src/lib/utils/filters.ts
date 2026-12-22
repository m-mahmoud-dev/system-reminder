import { endOfDay } from 'date-fns';
import { EventQueryInput } from '@/types';

export interface EventFilterValues {
  search?: string;
  status: 'all' | 'upcoming' | 'completed' | 'cancelled';
  category: string;
  dateFrom: Date | undefined;
  dateTo: Date | undefined;
}

/** Turns the filter controls into API query values, leaving out the ones that are not set. */
export function filtersToQuery(filters: EventFilterValues): EventQueryInput {
  return {
    search: filters.search || undefined,
    status: filters.status === 'all' ? undefined : filters.status,
    category: filters.category || undefined,
    start: filters.dateFrom?.toISOString(),
    end: filters.dateTo ? endOfDay(filters.dateTo).toISOString() : undefined,
  };
}
