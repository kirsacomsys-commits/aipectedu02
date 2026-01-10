import { useState } from 'react';
import { Bell, BellOff, Clock, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { useEventNotifications, EventReminder } from '@/hooks/useEventNotifications';

interface EventReminderDialogProps {
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string | null;
  existingReminder?: EventReminder;
}

const REMINDER_OPTIONS = [
  { value: '15', label: '15 minutes before' },
  { value: '30', label: '30 minutes before' },
  { value: '60', label: '1 hour before' },
  { value: '120', label: '2 hours before' },
  { value: '1440', label: '1 day before' },
  { value: '10080', label: '1 week before' },
];

export function EventReminderDialog({ 
  eventId, 
  eventTitle, 
  eventDate, 
  eventTime,
  existingReminder 
}: EventReminderDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedTime, setSelectedTime] = useState(existingReminder?.reminderTime?.toString() || '60');
  const { setReminder, removeReminder, getReminder } = useEventNotifications();
  
  const currentReminder = existingReminder || getReminder(eventId);

  const handleSetReminder = () => {
    setReminder(eventId, eventTitle, eventDate, eventTime, parseInt(selectedTime));
    setOpen(false);
  };

  const handleRemoveReminder = () => {
    removeReminder(eventId);
    setOpen(false);
  };

  const formatReminderTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} minutes before`;
    if (minutes === 60) return '1 hour before';
    if (minutes < 1440) return `${minutes / 60} hours before`;
    if (minutes === 1440) return '1 day before';
    return `${minutes / 1440} days before`;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant={currentReminder ? "secondary" : "outline"} 
          size="sm" 
          className="gap-2"
        >
          {currentReminder ? (
            <>
              <Bell className="w-4 h-4 text-primary" />
              <span className="hidden sm:inline">Reminder Set</span>
            </>
          ) : (
            <>
              <BellOff className="w-4 h-4" />
              <span className="hidden sm:inline">Set Reminder</span>
            </>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            Event Reminder
          </DialogTitle>
          <DialogDescription>
            Get notified before this event starts
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Event Info */}
          <div className="p-3 bg-muted/50 rounded-lg space-y-2">
            <h4 className="font-medium">{eventTitle}</h4>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {format(new Date(eventDate), 'MMM d, yyyy')}
              </div>
              {eventTime && (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {eventTime}
                </div>
              )}
            </div>
          </div>

          {/* Current Reminder Status */}
          {currentReminder && (
            <div className="flex items-center justify-between p-3 border rounded-lg bg-primary/5">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-primary" />
                <span className="text-sm">Current reminder:</span>
              </div>
              <Badge variant="secondary">
                {formatReminderTime(currentReminder.reminderTime)}
              </Badge>
            </div>
          )}

          {/* Reminder Selection */}
          <div className="space-y-2">
            <Label htmlFor="reminder-time">Remind me</Label>
            <Select value={selectedTime} onValueChange={setSelectedTime}>
              <SelectTrigger id="reminder-time">
                <SelectValue placeholder="Select time" />
              </SelectTrigger>
              <SelectContent>
                {REMINDER_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          {currentReminder && (
            <Button variant="outline" onClick={handleRemoveReminder} className="gap-2">
              <BellOff className="w-4 h-4" />
              Remove Reminder
            </Button>
          )}
          <Button onClick={handleSetReminder} className="gap-2">
            <Bell className="w-4 h-4" />
            {currentReminder ? 'Update Reminder' : 'Set Reminder'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
