import { Bell, Calendar, Clock, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format, formatDistanceToNow } from 'date-fns';
import { useEventNotifications } from '@/hooks/useEventNotifications';

export function UpcomingReminders() {
  const { getUpcomingReminders, removeReminder } = useEventNotifications();
  const upcomingReminders = getUpcomingReminders();

  const formatReminderTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m before`;
    if (minutes === 60) return '1h before';
    if (minutes < 1440) return `${minutes / 60}h before`;
    if (minutes === 1440) return '1 day before';
    return `${Math.floor(minutes / 1440)}d before`;
  };

  if (upcomingReminders.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              Upcoming Reminders
            </CardTitle>
            <CardDescription>
              You have {upcomingReminders.length} active reminder{upcomingReminders.length !== 1 ? 's' : ''}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-[300px]">
          <div className="space-y-3">
            {upcomingReminders.map((reminder) => {
              const eventDate = new Date(reminder.eventDate);
              if (reminder.eventTime) {
                const [hours, minutes] = reminder.eventTime.split(':').map(Number);
                eventDate.setHours(hours, minutes, 0, 0);
              }

              return (
                <div 
                  key={reminder.eventId} 
                  className="flex items-start justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <p className="font-medium truncate">{reminder.eventTitle}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(reminder.eventDate), 'MMM d')}
                      </div>
                      {reminder.eventTime && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {reminder.eventTime}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        <Bell className="w-3 h-3 mr-1" />
                        {formatReminderTime(reminder.reminderTime)}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(eventDate, { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    onClick={() => removeReminder(reminder.eventId)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
