'use client';

import { format } from 'date-fns';
import { X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { INotification } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils/cn';

interface NotificationItemProps {
  notification: INotification;
  onRead: (id: string) => void;
}

export function NotificationItem({ notification, onRead }: NotificationItemProps) {
  return (
    <button
      className={cn(
        'w-full p-3 text-left hover:bg-accent/50 transition-colors flex items-start gap-3',
        !notification.read && 'bg-primary/5'
      )}
      onClick={() => !notification.read && onRead(notification._id)}
    >
      <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: notification.read ? 'transparent' : 'hsl(var(--primary))' }} />
      <div className="flex-1 min-w-0">
        <p className={cn('font-medium', notification.read && 'text-muted-foreground')}>
          {notification.title}
        </p>
        <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
          {notification.message}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
        </p>
      </div>
      {!notification.read && (
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); onRead(notification._id); }}>
          <Check className="h-3.5 w-3.5" />
        </Button>
      )}
    </button>
  );
}