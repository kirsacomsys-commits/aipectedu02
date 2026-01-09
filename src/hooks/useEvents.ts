import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface Event {
  id: string;
  title: string;
  description: string | null;
  event_type: string;
  date: string;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  capacity: number | null;
  is_published: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  registration_count?: number;
  is_registered?: boolean;
}

export interface EventRegistration {
  id: string;
  event_id: string;
  user_id: string;
  status: string;
  registered_at: string;
  event?: Event;
  user?: {
    full_name: string;
    email: string;
  };
}

export function useEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, userRole } = useAuth();
  const { toast } = useToast();

  const fetchEvents = async () => {
    try {
      setLoading(true);
      
      // Fetch events
      const { data: eventsData, error: eventsError } = await supabase
        .from('events')
        .select('*')
        .order('date', { ascending: true });

      if (eventsError) throw eventsError;

      // Fetch registration counts
      const { data: registrations } = await supabase
        .from('event_registrations')
        .select('event_id, user_id');

      // Enrich events with registration data
      const enrichedEvents = (eventsData || []).map(event => {
        const eventRegistrations = registrations?.filter(r => r.event_id === event.id) || [];
        return {
          ...event,
          registration_count: eventRegistrations.length,
          is_registered: eventRegistrations.some(r => r.user_id === user?.id)
        };
      });

      setEvents(enrichedEvents);
    } catch (error: any) {
      console.error('Error fetching events:', error);
      toast({
        title: "Error",
        description: "Failed to load events",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const createEvent = async (eventData: Partial<Event>) => {
    try {
      const { data, error } = await supabase
        .from('events')
        .insert({
          ...eventData,
          created_by: user?.id
        } as any)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Event created successfully"
      });

      return data;
    } catch (error: any) {
      console.error('Error creating event:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create event",
        variant: "destructive"
      });
      return null;
    }
  };

  const updateEvent = async (id: string, eventData: Partial<Event>) => {
    try {
      const { data, error } = await supabase
        .from('events')
        .update(eventData as any)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Event updated successfully"
      });

      return data;
    } catch (error: any) {
      console.error('Error updating event:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update event",
        variant: "destructive"
      });
      return null;
    }
  };

  const deleteEvent = async (id: string) => {
    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Event deleted successfully"
      });

      return true;
    } catch (error: any) {
      console.error('Error deleting event:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete event",
        variant: "destructive"
      });
      return false;
    }
  };

  const registerForEvent = async (eventId: string) => {
    try {
      const { error } = await supabase
        .from('event_registrations')
        .insert({
          event_id: eventId,
          user_id: user?.id
        } as any);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Successfully registered for event"
      });

      fetchEvents();
      return true;
    } catch (error: any) {
      console.error('Error registering for event:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to register for event",
        variant: "destructive"
      });
      return false;
    }
  };

  const cancelRegistration = async (eventId: string) => {
    try {
      const { error } = await supabase
        .from('event_registrations')
        .delete()
        .eq('event_id', eventId)
        .eq('user_id', user?.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Registration cancelled"
      });

      fetchEvents();
      return true;
    } catch (error: any) {
      console.error('Error cancelling registration:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to cancel registration",
        variant: "destructive"
      });
      return false;
    }
  };

  const getEventRegistrations = async (eventId: string) => {
    try {
      const { data, error } = await supabase
        .from('event_registrations')
        .select('*, user:profiles(full_name)')
        .eq('event_id', eventId);

      if (error) throw error;

      return data || [];
    } catch (error: any) {
      console.error('Error fetching registrations:', error);
      return [];
    }
  };

  // Real-time subscription
  useEffect(() => {
    fetchEvents();

    const eventsChannel = supabase
      .channel('events-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'events' },
        () => fetchEvents()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'event_registrations' },
        () => fetchEvents()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(eventsChannel);
    };
  }, [user]);

  return {
    events,
    loading,
    fetchEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    registerForEvent,
    cancelRegistration,
    getEventRegistrations,
    canManageEvents: userRole === 'admin' || userRole === 'teacher'
  };
}
