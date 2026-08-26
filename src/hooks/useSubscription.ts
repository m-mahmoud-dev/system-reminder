'use client';

import { useState, useCallback } from 'react';
import { Plan } from '@/lib/constants/plans';

interface PlanLimits {
  maxEvents: number;
  maxRemindersPerEvent: number;
  maxRecurringEvents: number;
  emailNotifications: boolean;
  advancedCalendar: boolean;
  aiScheduling: boolean;
}

export function useSubscription() {
  const [plan, setPlan] = useState<Plan>('free');
  const [limits, setLimits] = useState<PlanLimits>({
    maxEvents: 50,
    maxRemindersPerEvent: 1,
    maxRecurringEvents: 5,
    emailNotifications: false,
    advancedCalendar: false,
    aiScheduling: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSubscription = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/subscription');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch subscription');
      }

      setPlan(data.limits.plan || 'free');
      setLimits(data.limits);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch subscription';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const checkEventLimit = useCallback(async () => {
    try {
      const response = await fetch('/api/subscription/check-event-limit');
      const data = await response.json();
      return data;
    } catch (err) {
      console.error('Check event limit error:', err);
      return { allowed: true, current: 0, limit: -1 };
    }
  }, []);

  const checkReminderLimit = useCallback(async (eventId: string) => {
    try {
      const response = await fetch(`/api/subscription/check-reminder-limit?eventId=${eventId}`);
      const data = await response.json();
      return data;
    } catch (err) {
      console.error('Check reminder limit error:', err);
      return { allowed: true, current: 0, limit: -1 };
    }
  }, []);

  const checkRecurringLimit = useCallback(async () => {
    try {
      const response = await fetch('/api/subscription/check-recurring-limit');
      const data = await response.json();
      return data;
    } catch (err) {
      console.error('Check recurring limit error:', err);
      return { allowed: true, current: 0, limit: -1 };
    }
  }, []);

  return {
    plan,
    limits,
    isLoading,
    error,
    fetchSubscription,
    checkEventLimit,
    checkReminderLimit,
    checkRecurringLimit,
  };
}