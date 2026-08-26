'use client';

import { useState, useCallback } from 'react';
import { IEvent, CreateEventInput, UpdateEventInput, EventQueryInput } from '@/types';

export function useEvents() {
  const [events, setEvents] = useState<IEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ total: 0, offset: 0, limit: 50 });

  const fetchEvents = useCallback(async (query: EventQueryInput = {}) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined) params.append(key, String(value));
      });

      const response = await fetch(`/api/events?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch events');
      }

      setEvents(data.events);
      setPagination((prev) => ({ ...prev, total: data.total, offset: query.offset || 0 }));
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch events';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getEvent = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/events/${id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch event');
      }

      return data.event;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch event';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createEvent = useCallback(async (data: CreateEventInput) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create event');
      }

      setEvents((prev) => [result.event, ...prev]);
      return result.event;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create event';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateEvent = useCallback(async (id: string, data: UpdateEventInput) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/events/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to update event');
      }

      setEvents((prev) => prev.map((e) => (e._id === id ? result.event : e)));
      return result.event;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update event';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteEvent = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/events/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to delete event');
      }

      setEvents((prev) => prev.filter((e) => e._id !== id));
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete event';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const completeEvent = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/events/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to complete event');
      }

      setEvents((prev) => prev.map((e) => (e._id === id ? result.event : e)));
      return result.event;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to complete event';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getUpcoming = useCallback(async (limit = 10) => {
    try {
      const response = await fetch(`/api/events?action=upcoming&limit=${limit}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch upcoming events');
      }

      return data.events;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch upcoming events';
      setError(message);
      throw err;
    }
  }, []);

  const getToday = useCallback(async (timezone = 'UTC') => {
    try {
      const response = await fetch(`/api/events?action=today`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch today events');
      }

      return data.events;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch today events';
      setError(message);
      throw err;
    }
  }, []);

  const getOverdue = useCallback(async () => {
    try {
      const response = await fetch(`/api/events?action=overdue`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch overdue events');
      }

      return data.events;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch overdue events';
      setError(message);
      throw err;
    }
  }, []);

  const getStats = useCallback(async () => {
    try {
      const response = await fetch(`/api/events?action=stats`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch stats');
      }

      return data.stats;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch stats';
      setError(message);
      throw err;
    }
  }, []);

  return {
    events,
    isLoading,
    error,
    pagination,
    fetchEvents,
    getEvent,
    createEvent,
    updateEvent,
    deleteEvent,
    completeEvent,
    getUpcoming,
    getToday,
    getOverdue,
    getStats,
  };
}