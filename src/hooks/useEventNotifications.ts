import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { usePushNotifications } from './usePushNotifications';

export interface EventReminder {
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string | null;
  reminderTime: number; // minutes before event
  notified: boolean;
}

export function useEventNotifications() {
  const [registeredEvents, setRegisteredEvents] = useState<any[]>([]);
  const [reminders, setReminders] = useState<EventReminder[]>([]);
  const [loading, setLoading] = useState(true);
  
  const { user } = useAuth();
  const { toast } = useToast();
  const { showLocalNotification, isSubscribed } = usePushNotifications();

  // Fetch user's registered events
  const fetchRegisteredEvents = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('event_registrations')
        .select(`
          id,
          event_id,
          status,
          registered_at,
          events:event_id (
            id,
            title,
            description,
            date,
            start_time,
            location,
            event_type
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'registered');

      if (error) throw error;

      setRegisteredEvents(data || []);
      
      // Load saved reminders from localStorage
      const savedReminders = localStorage.getItem(`event_reminders_${user.id}`);
      if (savedReminders) {
        setReminders(JSON.parse(savedReminders));
      }
    } catch (error) {
      console.error('Error fetching registered events:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Set a reminder for an event
  const setReminder = useCallback((eventId: string, eventTitle: string, eventDate: string, eventTime: string | null, minutesBefore: number) => {
    if (!user) return;

    const newReminder: EventReminder = {
      eventId,
      eventTitle,
      eventDate,
      eventTime,
      reminderTime: minutesBefore,
      notified: false
    };

    setReminders(prev => {
      // Remove existing reminder for this event
      const filtered = prev.filter(r => r.eventId !== eventId);
      const updated = [...filtered, newReminder];
      
      // Save to localStorage
      localStorage.setItem(`event_reminders_${user.id}`, JSON.stringify(updated));
      
      return updated;
    });

    toast({
      title: "Reminder Set",
      description: `You'll be notified ${minutesBefore} minutes before "${eventTitle}"`
    });
  }, [user, toast]);

  // Remove a reminder
  const removeReminder = useCallback((eventId: string) => {
    if (!user) return;

    setReminders(prev => {
      const updated = prev.filter(r => r.eventId !== eventId);
      localStorage.setItem(`event_reminders_${user.id}`, JSON.stringify(updated));
      return updated;
    });

    toast({
      title: "Reminder Removed",
      description: "Event reminder has been cancelled"
    });
  }, [user, toast]);

  // Check for upcoming reminders
  const checkReminders = useCallback(() => {
    if (!user) return;

    const now = new Date();
    let updated = false;

    setReminders(prev => {
      const newReminders = prev.map(reminder => {
        if (reminder.notified) return reminder;

        // Calculate event datetime
        const eventDate = new Date(reminder.eventDate);
        if (reminder.eventTime) {
          const [hours, minutes] = reminder.eventTime.split(':').map(Number);
          eventDate.setHours(hours, minutes, 0, 0);
        } else {
          eventDate.setHours(9, 0, 0, 0); // Default to 9 AM if no time specified
        }

        // Calculate reminder time
        const reminderDateTime = new Date(eventDate.getTime() - reminder.reminderTime * 60 * 1000);

        // Check if it's time to notify
        if (now >= reminderDateTime && now < eventDate) {
          updated = true;
          
          // Show notification
          if (isSubscribed) {
            showLocalNotification(
              `Upcoming Event: ${reminder.eventTitle}`,
              `Your event starts in ${reminder.reminderTime} minutes!`,
              '/events'
            );
          }

          // Show toast notification
          toast({
            title: `⏰ Upcoming Event`,
            description: `"${reminder.eventTitle}" starts in ${reminder.reminderTime} minutes!`,
          });

          return { ...reminder, notified: true };
        }

        return reminder;
      });

      if (updated) {
        localStorage.setItem(`event_reminders_${user.id}`, JSON.stringify(newReminders));
      }

      return newReminders;
    });

    // Clean up past reminders
    setReminders(prev => {
      const upcomingReminders = prev.filter(reminder => {
        const eventDate = new Date(reminder.eventDate);
        if (reminder.eventTime) {
          const [hours, minutes] = reminder.eventTime.split(':').map(Number);
          eventDate.setHours(hours, minutes, 0, 0);
        }
        return eventDate > now;
      });

      if (upcomingReminders.length !== prev.length) {
        localStorage.setItem(`event_reminders_${user.id}`, JSON.stringify(upcomingReminders));
      }

      return upcomingReminders;
    });
  }, [user, isSubscribed, showLocalNotification, toast]);

  // Check reminders every minute
  useEffect(() => {
    if (!user) return;

    fetchRegisteredEvents();
    checkReminders();

    const interval = setInterval(checkReminders, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [user, fetchRegisteredEvents, checkReminders]);

  // Real-time subscription for registration changes
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('event-registrations-notifications')
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'event_registrations',
          filter: `user_id=eq.${user.id}`
        },
        () => fetchRegisteredEvents()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchRegisteredEvents]);

  // Get reminder for a specific event
  const getReminder = useCallback((eventId: string) => {
    return reminders.find(r => r.eventId === eventId);
  }, [reminders]);

  // Get all upcoming events with reminders
  const getUpcomingReminders = useCallback(() => {
    const now = new Date();
    return reminders
      .filter(r => !r.notified && new Date(r.eventDate) > now)
      .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());
  }, [reminders]);

  return {
    registeredEvents,
    reminders,
    loading,
    setReminder,
    removeReminder,
    getReminder,
    getUpcomingReminders,
    fetchRegisteredEvents
  };
}
