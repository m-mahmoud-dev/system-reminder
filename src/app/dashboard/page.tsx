'use client';

import { useEffect, useState } from 'react';
import { Plus, Calendar, List, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatsCards } from '@/components/dashboard/StatsCards';
import { UpcomingEvents } from '@/components/dashboard/UpcomingEvents';
import { TodayEvents } from '@/components/dashboard/TodayEvents';
import { QuickCreate } from '@/components/dashboard/QuickCreate';
import { useEvents } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { format } from 'date-fns';
import { IEvent } from '@/types';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { getStats, getUpcoming, getToday, createEvent, completeEvent } = useEvents();
  const [stats, setStats] = useState({ total: 0, upcoming: 0, completed: 0, overdue: 0, thisMonth: 0 });
  const [upcomingEvents, setUpcomingEvents] = useState<IEvent[]>([]);
  const [todayEvents, setTodayEvents] = useState<IEvent[]>([]);
  const [timezone, setTimezone] = useState('UTC');

  useEffect(() => {
    if (user) {
      setTimezone(user.timezone);
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      const [statsData, upcomingData, todayData] = await Promise.all([
        getStats(),
        getUpcoming(5),
        getToday(timezone),
      ]);
      setStats(statsData);
      setUpcomingEvents(upcomingData);
      setTodayEvents(todayData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  };

  const handleQuickCreate = async (data: { title: string; date: Date }) => {
    try {
      const startAt = new Date(data.date);
      startAt.setHours(9, 0, 0, 0);
      const endAt = new Date(startAt);
      endAt.setHours(10, 0, 0, 0);

      await createEvent({
        title: data.title,
        startAt: startAt.toISOString(),
        endAt: endAt.toISOString(),
        timezone,
        reminders: [{ offsetMinutes: 30, type: 'in_app' }],
      });
      loadDashboardData();
    } catch (error) {
      console.error('Failed to create event:', error);
    }
  };

  const handleEventClick = (event: IEvent) => {
    router.push(`/dashboard/events/${event._id}`);
  };

  const handleComplete = async (event: IEvent) => {
    await completeEvent(event._id);
    loadDashboardData();
  };

  if (!user) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse h-24 bg-muted rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="animate-pulse h-64 bg-muted rounded-lg" />
          <div className="animate-pulse h-64 bg-muted rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Hello, {user?.name?.split(' ')[0] || 'there'}!</h1>
          <p className="text-muted-foreground">Here&apos;s what&apos;s happening today</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/events/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Event
            </Button>
          </Link>
          <Link href="/dashboard/calendar">
            <Button variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              Calendar
            </Button>
          </Link>
        </div>
      </div>

      <StatsCards stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <TodayEvents
            events={todayEvents}
            timezone={timezone}
            onEventClick={handleEventClick}
            onComplete={handleComplete}
            onViewAll={() => router.push('/dashboard/events')}
          />
          <UpcomingEvents
            events={upcomingEvents}
            timezone={timezone}
            onEventClick={handleEventClick}
            onViewAll={() => router.push('/dashboard/events')}
          />
        </div>

        <div className="space-y-6">
          <QuickCreate onCreate={handleQuickCreate} />
          
          <div className="bg-card border rounded-lg p-4">
            <h3 className="font-semibold mb-4">Quick Stats</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Timezone</dt>
                <dd className="font-medium">{timezone}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Plan</dt>
                <dd className="font-medium capitalize">{user?.plan || 'free'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Events this month</dt>
                <dd className="font-medium">{stats.thisMonth}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}