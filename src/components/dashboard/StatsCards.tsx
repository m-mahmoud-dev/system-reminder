import { EventStats } from '@/types';
import { Calendar, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';

interface StatsCardsProps {
  stats: EventStats;
}

const statConfig = [
  { key: 'total', label: 'Total Events', icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { key: 'upcoming', label: 'Upcoming', icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-500/10' },
  { key: 'completed', label: 'Completed', icon: CheckCircle, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  { key: 'overdue', label: 'Overdue', icon: Clock, color: 'text-red-500', bg: 'bg-red-500/10' },
];

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {statConfig.map(({ key, label, icon: Icon, color, bg }) => (
        <Card key={key}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-3xl font-bold mt-1">{stats[key as keyof EventStats]}</p>
              </div>
              <div className={cn('p-3 rounded-lg', bg)}>
                <Icon className={cn('h-6 w-6', color)} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}