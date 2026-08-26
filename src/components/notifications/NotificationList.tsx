'use client';

import { format } from 'date-fns';
import { X, Check, Mail, Bell, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { INotification } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils/cn';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useNotifications } from '@/hooks/useNotifications';

interface NotificationListProps {
  onNotificationClick?: (notification: INotification) => void;
}

export function NotificationList({ onNotificationClick }: NotificationListProps) {
  const { notifications, unreadCount, fetchNotifications, markAsRead, markAllAsRead, deleteNotification, isLoading } = useNotifications();

  const filteredNotifications = (filter: 'all' | 'unread') => {
    if (filter === 'unread') return notifications.filter((n) => !n.read);
    return notifications;
  };

  return (
    <div className="flex-1 overflow-hidden">
      <Tabs defaultValue="all" className="flex-1 flex flex-col">
        <TabsList className="border-b">
          <TabsTrigger value="all">All ({notifications.length})</TabsTrigger>
          <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="divide-y p-4">
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="animate-pulse h-20 bg-muted rounded" />
                  ))}
                </div>
              ) : filteredNotifications('all').length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">No notifications</div>
              ) : (
                filteredNotifications('all').map((notification) => (
                  <NotificationListItem
                    key={notification._id}
                    notification={notification}
                    onRead={markAsRead}
                    onDelete={deleteNotification}
                    onClick={onNotificationClick}
                  />
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="unread" className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="divide-y p-4">
              {filteredNotifications('unread').length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">No unread notifications</div>
              ) : (
                filteredNotifications('unread').map((notification) => (
                  <NotificationListItem
                    key={notification._id}
                    notification={notification}
                    onRead={markAsRead}
                    onDelete={deleteNotification}
                    onClick={onNotificationClick}
                  />
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function NotificationListItem({
  notification,
  onRead,
  onDelete,
  onClick,
}: {
  notification: INotification;
  onRead: (id: string) => void;
  onDelete: (id: string) => void;
  onClick?: (notification: INotification) => void;
}) {
  const getTypeIcon = (type?: string) => {
    switch (type) {
      case 'email': return <Mail className="h-4 w-4" />;
      case 'push': return <Smartphone className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  return (
    <div className={cn('p-3 hover:bg-accent/50 transition-colors', !notification.read && 'bg-primary/5')}>
      <div className="flex items-start gap-3">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-muted">
          {getTypeIcon(notification.eventId ? 'event' : 'in_app')}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className={cn('font-medium', !notification.read && 'text-foreground', notification.read && 'text-muted-foreground')}>
              {notification.title}
            </h4>
            <div className="flex items-center gap-1">
              {!notification.read && (
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); onRead(notification._id); }}>
                  <Check className="h-3.5 w-3.5" />
                </Button>
              )}
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); onDelete(notification._id); }}>
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
          <p className={cn('text-sm mt-1', notification.read && 'text-muted-foreground')}>
            {notification.message}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
          </p>
        </div>
      </div>
    </div>
  );
}