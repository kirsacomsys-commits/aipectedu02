import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useNotificationPreferences } from './useNotificationPreferences';

type NotificationType = 
  | 'grade_update' 
  | 'course_published' 
  | 'attendance_alert' 
  | 'course_completed' 
  | 'badge_earned' 
  | 'leaderboard_top' 
  | 'event_reminder' 
  | 'assignment_due' 
  | 'quiz_available' 
  | 'announcement' 
  | 'fee_reminder'
  | 'link_code_generated';

interface NotificationData {
  [key: string]: any;
}

export function useEmailNotifications() {
  const { user } = useAuth();
  const { preferences, isNotificationEnabled } = useNotificationPreferences();

  const sendNotification = useCallback(async (
    type: NotificationType,
    data: NotificationData,
    targetUserId?: string,
    targetEmail?: string
  ) => {
    const userId = targetUserId || user?.id;
    
    if (!userId) {
      console.error('No user ID available for notification');
      return { success: false, error: 'No user ID' };
    }

    // Check if the notification type is enabled based on preferences
    const typeToPreferenceMap: Record<NotificationType, string> = {
      grade_update: 'grades',
      course_published: 'courseUpdates',
      attendance_alert: 'attendance',
      course_completed: 'achievements',
      badge_earned: 'achievements',
      leaderboard_top: 'achievements',
      event_reminder: 'eventReminders',
      assignment_due: 'assignments',
      quiz_available: 'quizzes',
      announcement: 'announcements',
      fee_reminder: 'fees',
      link_code_generated: 'announcements'
    };

    const preferenceKey = typeToPreferenceMap[type];
    
    // Only check preferences if this is for the current user
    if (userId === user?.id && preferenceKey && !isNotificationEnabled(preferenceKey as any)) {
      console.log(`Notification type ${type} is disabled in preferences`);
      return { success: true, skipped: true, reason: 'preference_disabled' };
    }

    // Check if email is enabled
    if (userId === user?.id && !isNotificationEnabled('email')) {
      console.log('Email notifications are disabled');
      return { success: true, skipped: true, reason: 'email_disabled' };
    }

    try {
      const { data: response, error } = await supabase.functions.invoke('send-notification', {
        body: {
          type,
          user_id: userId,
          user_email: targetEmail,
          data,
          preferences: userId === user?.id ? {
            email: preferences.email,
            push: preferences.push
          } : undefined
        }
      });

      if (error) throw error;

      console.log(`${type} notification sent successfully`, response);
      return { success: true, data: response };
    } catch (error) {
      console.error(`Failed to send ${type} notification:`, error);
      return { success: false, error };
    }
  }, [user, preferences, isNotificationEnabled]);

  // Convenience methods for specific notification types
  const sendGradeUpdate = useCallback((data: {
    assignment_title: string;
    course_title?: string;
    score: number;
    max_score: number;
    feedback?: string;
  }, userId?: string, email?: string) => {
    return sendNotification('grade_update', data, userId, email);
  }, [sendNotification]);

  const sendCoursePublished = useCallback((data: {
    course_title: string;
    description?: string;
    instructor_name?: string;
  }, userId?: string, email?: string) => {
    return sendNotification('course_published', data, userId, email);
  }, [sendNotification]);

  const sendAttendanceAlert = useCallback((data: {
    student_name: string;
    date: string;
    status: string;
    notes?: string;
  }, userId?: string, email?: string) => {
    return sendNotification('attendance_alert', data, userId, email);
  }, [sendNotification]);

  const sendEventReminder = useCallback((data: {
    event_title: string;
    event_date: string;
    event_time?: string;
    location?: string;
    description?: string;
    time_until: string;
  }, userId?: string, email?: string) => {
    return sendNotification('event_reminder', data, userId, email);
  }, [sendNotification]);

  const sendAssignmentDue = useCallback((data: {
    assignment_title: string;
    course_title?: string;
    due_date: string;
    max_score?: number;
  }, userId?: string, email?: string) => {
    return sendNotification('assignment_due', data, userId, email);
  }, [sendNotification]);

  const sendQuizAvailable = useCallback((data: {
    quiz_title: string;
    course_title?: string;
    time_limit?: number;
    passing_score?: number;
  }, userId?: string, email?: string) => {
    return sendNotification('quiz_available', data, userId, email);
  }, [sendNotification]);

  const sendAnnouncement = useCallback((data: {
    title: string;
    message: string;
    action_url?: string;
  }, userId?: string, email?: string) => {
    return sendNotification('announcement', data, userId, email);
  }, [sendNotification]);

  const sendFeeReminder = useCallback((data: {
    fee_type?: string;
    amount: number;
    due_date: string;
    description?: string;
  }, userId?: string, email?: string) => {
    return sendNotification('fee_reminder', data, userId, email);
  }, [sendNotification]);

  const sendLinkCodeGenerated = useCallback((data: {
    student_name: string;
    link_code: string;
    expires_at: string;
    max_uses?: number | null;
  }, userId?: string, email?: string) => {
    return sendNotification('link_code_generated', data, userId, email);
  }, [sendNotification]);

  return {
    sendNotification,
    sendGradeUpdate,
    sendCoursePublished,
    sendAttendanceAlert,
    sendEventReminder,
    sendAssignmentDue,
    sendQuizAvailable,
    sendAnnouncement,
    sendFeeReminder,
    sendLinkCodeGenerated
  };
}
