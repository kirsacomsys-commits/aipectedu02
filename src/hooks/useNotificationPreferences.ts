import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export interface NotificationPreferences {
  // Channels
  email: boolean;
  push: boolean;
  sms: boolean;
  inApp: boolean;
  
  // Event Types
  events: boolean;
  eventReminders: boolean;
  grades: boolean;
  attendance: boolean;
  fees: boolean;
  announcements: boolean;
  messages: boolean;
  achievements: boolean;
  courseUpdates: boolean;
  assignments: boolean;
  quizzes: boolean;
  
  // Timing
  reminderTime: string; // "15min" | "30min" | "1hour" | "1day"
  digestFrequency: string; // "realtime" | "daily" | "weekly" | "never"
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
}

const defaultPreferences: NotificationPreferences = {
  email: true,
  push: true,
  sms: false,
  inApp: true,
  
  events: true,
  eventReminders: true,
  grades: true,
  attendance: true,
  fees: true,
  announcements: true,
  messages: true,
  achievements: true,
  courseUpdates: true,
  assignments: true,
  quizzes: true,
  
  reminderTime: '1hour',
  digestFrequency: 'daily',
  quietHoursEnabled: false,
  quietHoursStart: '22:00',
  quietHoursEnd: '08:00',
};

export function useNotificationPreferences() {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<NotificationPreferences>(defaultPreferences);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const storageKey = user ? `notification_preferences_${user.id}` : 'notification_preferences_guest';

  // Load preferences from localStorage
  useEffect(() => {
    setIsLoading(true);
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        setPreferences({ ...defaultPreferences, ...parsed });
      } else {
        setPreferences(defaultPreferences);
      }
    } catch (error) {
      console.error('Error loading notification preferences:', error);
      setPreferences(defaultPreferences);
    }
    setIsLoading(false);
  }, [storageKey]);

  // Save preferences to localStorage
  const savePreferences = useCallback(async (newPreferences: NotificationPreferences) => {
    setIsSaving(true);
    try {
      localStorage.setItem(storageKey, JSON.stringify(newPreferences));
      setPreferences(newPreferences);
      return true;
    } catch (error) {
      console.error('Error saving notification preferences:', error);
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [storageKey]);

  // Update a single preference
  const updatePreference = useCallback(<K extends keyof NotificationPreferences>(
    key: K,
    value: NotificationPreferences[K]
  ) => {
    const newPreferences = { ...preferences, [key]: value };
    setPreferences(newPreferences);
    return newPreferences;
  }, [preferences]);

  // Reset to defaults
  const resetToDefaults = useCallback(() => {
    setPreferences(defaultPreferences);
    localStorage.removeItem(storageKey);
  }, [storageKey]);

  // Check if notifications should be sent based on quiet hours
  const isInQuietHours = useCallback(() => {
    if (!preferences.quietHoursEnabled) return false;
    
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const [startHour, startMin] = preferences.quietHoursStart.split(':').map(Number);
    const [endHour, endMin] = preferences.quietHoursEnd.split(':').map(Number);
    
    const startTime = startHour * 60 + startMin;
    const endTime = endHour * 60 + endMin;
    
    // Handle overnight quiet hours (e.g., 22:00 - 08:00)
    if (startTime > endTime) {
      return currentTime >= startTime || currentTime < endTime;
    }
    
    return currentTime >= startTime && currentTime < endTime;
  }, [preferences.quietHoursEnabled, preferences.quietHoursStart, preferences.quietHoursEnd]);

  // Check if a specific notification type is enabled
  const isNotificationEnabled = useCallback((type: keyof NotificationPreferences) => {
    if (isInQuietHours()) return false;
    return preferences[type] === true;
  }, [preferences, isInQuietHours]);

  return {
    preferences,
    isLoading,
    isSaving,
    updatePreference,
    savePreferences,
    resetToDefaults,
    isInQuietHours,
    isNotificationEnabled,
  };
}
