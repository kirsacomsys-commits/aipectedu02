import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export type NotificationType = 
  | 'email'
  | 'push'
  | 'reminder'
  | 'event_reminder'
  | 'assignment_due'
  | 'quiz_available'
  | 'announcement'
  | 'fee_reminder'
  | 'grade_update';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  metadata?: Record<string, any>;
  source: 'email' | 'push' | 'system';
}

// This hook aggregates notifications from various sources
export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();
  const { toast } = useToast();

  // Local storage key for read status
  const getReadStatusKey = useCallback(() => {
    return `notifications_read_${user?.id || 'anonymous'}`;
  }, [user?.id]);

  // Get read notification IDs from local storage
  const getReadNotificationIds = useCallback((): string[] => {
    try {
      const stored = localStorage.getItem(getReadStatusKey());
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }, [getReadStatusKey]);

  // Save read notification IDs to local storage
  const saveReadNotificationIds = useCallback((ids: string[]) => {
    try {
      localStorage.setItem(getReadStatusKey(), JSON.stringify(ids));
    } catch (error) {
      console.error('Failed to save read status:', error);
    }
  }, [getReadStatusKey]);

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const readIds = getReadNotificationIds();
      const aggregatedNotifications: Notification[] = [];

      // Fetch email notifications
      const { data: emailNotifications } = await supabase
        .from('email_notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (emailNotifications) {
        emailNotifications.forEach((email) => {
          aggregatedNotifications.push({
            id: `email_${email.id}`,
            type: email.notification_type as NotificationType,
            title: email.subject,
            message: email.content || '',
            read: readIds.includes(`email_${email.id}`),
            created_at: email.created_at,
            source: 'email',
            metadata: {
              status: email.status,
              sent_at: email.sent_at,
            },
          });
        });
      }

      // Fetch push subscriptions to check if push is enabled
      const { data: pushSubs } = await supabase
        .from('push_subscriptions')
        .select('id, created_at')
        .eq('user_id', user.id)
        .limit(1);

      if (pushSubs && pushSubs.length > 0) {
        // Add a system notification about push being enabled
        aggregatedNotifications.push({
          id: 'push_enabled',
          type: 'push' as NotificationType,
          title: 'Push Notifications Enabled',
          message: 'You will receive push notifications for important updates.',
          read: readIds.includes('push_enabled'),
          created_at: pushSubs[0].created_at,
          source: 'push',
        });
      }

      // Fetch upcoming event reminders
      const { data: eventReminders } = await supabase
        .from('events')
        .select('id, title, date, start_time')
        .gte('date', new Date().toISOString().split('T')[0])
        .order('date', { ascending: true })
        .limit(10);

      if (eventReminders) {
        eventReminders.forEach((event) => {
          const reminderId = `reminder_${event.id}`;
          aggregatedNotifications.push({
            id: reminderId,
            type: 'event_reminder',
            title: `Upcoming: ${event.title}`,
            message: `Scheduled for ${new Date(event.date).toLocaleDateString()}${event.start_time ? ` at ${event.start_time}` : ''}`,
            read: readIds.includes(reminderId),
            created_at: new Date().toISOString(),
            source: 'system',
            metadata: { event_id: event.id, date: event.date },
          });
        });
      }

      // Sort by created_at descending
      aggregatedNotifications.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      setNotifications(aggregatedNotifications);
      setUnreadCount(aggregatedNotifications.filter((n) => !n.read).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  }, [user, getReadNotificationIds]);

  const markAsRead = useCallback(
    (notificationId: string) => {
      const readIds = getReadNotificationIds();
      if (!readIds.includes(notificationId)) {
        const newReadIds = [...readIds, notificationId];
        saveReadNotificationIds(newReadIds);
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notificationId ? { ...n, read: true } : n
          )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    },
    [getReadNotificationIds, saveReadNotificationIds]
  );

  const markAllAsRead = useCallback(() => {
    const allIds = notifications.map((n) => n.id);
    saveReadNotificationIds(allIds);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
    toast({
      title: "All caught up!",
      description: "All notifications marked as read",
    });
  }, [notifications, saveReadNotificationIds, toast]);

  const deleteNotification = useCallback(
    (notificationId: string) => {
      // For local notifications, just remove from state
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
      
      // Update read IDs to remove this one
      const readIds = getReadNotificationIds();
      saveReadNotificationIds(readIds.filter((id) => id !== notificationId));
    },
    [getReadNotificationIds, saveReadNotificationIds]
  );

  useEffect(() => {
    fetchNotifications();

    // Set up realtime subscription for new notifications
    const channel = supabase
      .channel('notifications-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'email_notifications' },
        () => fetchNotifications()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchNotifications]);

  return {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh: fetchNotifications,
  };
}
