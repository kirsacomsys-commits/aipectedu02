import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { usePushNotifications } from './usePushNotifications';
import { useNotificationPreferences } from './useNotificationPreferences';

export interface EventReminder {
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string | null;
  reminderTime: number; // minutes before event
  notified: boolean;
  emailSent: boolean;
}

export function useEventNotifications() {
  const [registeredEvents, setRegisteredEvents] = useState<any[]>([]);
  const [reminders, setReminders] = useState<EventReminder[]>([]);
  const [loading, setLoading] = useState(true);
  
  const { user } = useAuth();
  const { toast } = useToast();
  const { showLocalNotification, isSubscribed } = usePushNotifications();
  const { preferences, isNotificationEnabled } = useNotificationPreferences();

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

  // Send email notification for event reminder
  const sendEmailReminder = useCallback(async (reminder: EventReminder, timeUntil: string) => {
    if (!user || !isNotificationEnabled('email') || !isNotificationEnabled('eventReminders')) {
      return false;
    }

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('email, full_name')
        .eq('user_id', user.id)
        .single();

      if (!profile?.email) return false;

      // Get event details
      const event = registeredEvents.find(e => e.events?.id === reminder.eventId)?.events;
      
      await supabase.functions.invoke('send-notification', {
        body: {
          type: 'event_reminder',
          user_id: user.id,
          user_email: profile.email,
          data: {
            user_name: profile.full_name,
            event_title: reminder.eventTitle,
            event_date: new Date(reminder.eventDate).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            }),
            event_time: reminder.eventTime,
            location: event?.location,
            description: event?.description,
            time_until: timeUntil
          },
          preferences: {
            email: preferences.email,
            push: preferences.push
          }
        }
      });

      console.log('Event reminder email sent successfully');
      return true;
    } catch (error) {
      console.error('Failed to send event reminder email:', error);
      return false;
    }
  }, [user, isNotificationEnabled, preferences, registeredEvents]);

  // Set a reminder for an event
  const setReminder = useCallback((eventId: string, eventTitle: string, eventDate: string, eventTime: string | null, minutesBefore: number) => {
    if (!user) return;

    const newReminder: EventReminder = {
      eventId,
      eventTitle,
      eventDate,
      eventTime,
      reminderTime: minutesBefore,
      notified: false,
      emailSent: false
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
      description: `You'll be notified ${minutesBefore} minutes before "${eventTitle}"${preferences.email ? ' (including email)' : ''}`
    });
  }, [user, toast, preferences.email]);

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

  // Format time until event
  const formatTimeUntil = (minutes: number): string => {
    if (minutes < 60) return `${minutes} minutes`;
    if (minutes < 1440) return `${Math.round(minutes / 60)} hours`;
    return `${Math.round(minutes / 1440)} days`;
  };

  // Check for upcoming reminders
  const checkReminders = useCallback(async () => {
    if (!user) return;

    const now = new Date();
    let updated = false;

    const newReminders = await Promise.all(reminders.map(async (reminder) => {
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
        
        const timeUntil = formatTimeUntil(reminder.reminderTime);

        // Send email if not already sent and email notifications are enabled
        let emailSent = reminder.emailSent;
        if (!emailSent && isNotificationEnabled('email') && isNotificationEnabled('eventReminders')) {
          emailSent = await sendEmailReminder(reminder, timeUntil);
        }
        
        // Show push notification if enabled
        if (isSubscribed && isNotificationEnabled('push')) {
          showLocalNotification(
            `Upcoming Event: ${reminder.eventTitle}`,
            `Your event starts in ${timeUntil}!`,
            '/events'
          );
        }

        // Show toast notification if in-app notifications are enabled
        if (isNotificationEnabled('inApp')) {
          toast({
            title: `⏰ Upcoming Event`,
            description: `"${reminder.eventTitle}" starts in ${timeUntil}!`,
          });
        }

        return { ...reminder, notified: true, emailSent };
      }

      return reminder;
    }));

    if (updated) {
      setReminders(newReminders);
      localStorage.setItem(`event_reminders_${user.id}`, JSON.stringify(newReminders));
    }

    // Clean up past reminders
    const upcomingReminders = newReminders.filter(reminder => {
      const eventDate = new Date(reminder.eventDate);
      if (reminder.eventTime) {
        const [hours, minutes] = reminder.eventTime.split(':').map(Number);
        eventDate.setHours(hours, minutes, 0, 0);
      }
      return eventDate > now;
    });

    if (upcomingReminders.length !== newReminders.length) {
      setReminders(upcomingReminders);
      localStorage.setItem(`event_reminders_${user.id}`, JSON.stringify(upcomingReminders));
    }
  }, [user, reminders, isSubscribed, showLocalNotification, toast, isNotificationEnabled, sendEmailReminder]);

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
    fetchRegisteredEvents,
    sendEmailReminder
  };
}
