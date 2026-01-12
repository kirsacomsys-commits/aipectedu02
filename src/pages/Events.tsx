import { useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Plus,
  Edit,
  Trash2,
  Users,
  Eye,
  EyeOff,
  Search,
  Filter,
  CalendarDays,
  PartyPopper,
  GraduationCap,
  Trophy,
  Briefcase,
  Bell,
  LayoutGrid,
  List,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEvents, Event } from "@/hooks/useEvents";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { EventReminderDialog } from "@/components/events/EventReminderDialog";
import { UpcomingReminders } from "@/components/events/UpcomingReminders";
import { EventCalendarView } from "@/components/events/EventCalendarView";
import { useEventNotifications } from "@/hooks/useEventNotifications";

const eventTypeConfig: Record<string, { icon: any; color: string; label: string }> = {
  event: { icon: PartyPopper, color: "bg-accent/10 text-accent border-accent/20", label: "Event" },
  meeting: { icon: Users, color: "bg-info/10 text-info border-info/20", label: "Meeting" },
  exam: { icon: GraduationCap, color: "bg-warning/10 text-warning border-warning/20", label: "Exam" },
  sports: { icon: Trophy, color: "bg-success/10 text-success border-success/20", label: "Sports" },
  career: { icon: Briefcase, color: "bg-purple-500/10 text-purple-500 border-purple-500/20", label: "Career" },
  holiday: { icon: CalendarDays, color: "bg-muted text-muted-foreground border-muted", label: "Holiday" },
};

export default function Events() {
  const { events, loading, createEvent, updateEvent, deleteEvent, registerForEvent, cancelRegistration, canManageEvents } = useEvents();
  const { reminders, setReminder, registeredEvents } = useEventNotifications();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [viewType, setViewType] = useState<"list" | "calendar">("list");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [reminderDialogEvent, setReminderDialogEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    event_type: "event",
    date: "",
    start_time: "",
    end_time: "",
    location: "",
    capacity: "",
    is_published: false,
  });

  // Get registered event IDs
  const registeredEventIds = registeredEvents.map(r => r.events?.id).filter(Boolean) as string[];

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      event_type: "event",
      date: "",
      start_time: "",
      end_time: "",
      location: "",
      capacity: "",
      is_published: false,
    });
    setEditingEvent(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const eventData = {
      ...formData,
      capacity: formData.capacity ? parseInt(formData.capacity) : null,
    };

    if (editingEvent) {
      await updateEvent(editingEvent.id, eventData);
    } else {
      await createEvent(eventData);
    }

    resetForm();
    setIsCreateOpen(false);
  };

  const handleEdit = (event: Event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description || "",
      event_type: event.event_type,
      date: event.date,
      start_time: event.start_time || "",
      end_time: event.end_time || "",
      location: event.location || "",
      capacity: event.capacity?.toString() || "",
      is_published: event.is_published,
    });
    setIsCreateOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this event?")) {
      await deleteEvent(id);
    }
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || event.event_type === filterType;
    return matchesSearch && matchesType;
  });

  const upcomingEvents = filteredEvents.filter(e => new Date(e.date) >= new Date());
  const pastEvents = filteredEvents.filter(e => new Date(e.date) < new Date());

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Event Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage school events, meetings, and activities
          </p>
        </div>
        {canManageEvents && (
          <Dialog open={isCreateOpen} onOpenChange={(open) => { setIsCreateOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="gap-2" variant="gradient">
                <Plus className="w-4 h-4" />
                Create Event
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{editingEvent ? "Edit Event" : "Create New Event"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Event Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="event_type">Type</Label>
                    <Select value={formData.event_type} onValueChange={(v) => setFormData({ ...formData, event_type: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(eventTypeConfig).map(([key, config]) => (
                          <SelectItem key={key} value={key}>{config.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start_time">Start Time</Label>
                    <Input
                      id="start_time"
                      type="time"
                      value={formData.start_time}
                      onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end_time">End Time</Label>
                    <Input
                      id="end_time"
                      type="time"
                      value={formData.end_time}
                      onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="capacity">Capacity</Label>
                    <Input
                      id="capacity"
                      type="number"
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                      placeholder="Unlimited"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch
                      id="is_published"
                      checked={formData.is_published}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
                    />
                    <Label htmlFor="is_published">Publish immediately</Label>
                  </div>
                </div>

                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={() => { setIsCreateOpen(false); resetForm(); }}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="gradient">
                    {editingEvent ? "Update Event" : "Create Event"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-accent/10">
                <Calendar className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">{events.length}</p>
                <p className="text-sm text-muted-foreground">Total Events</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <Eye className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{events.filter(e => e.is_published).length}</p>
                <p className="text-sm text-muted-foreground">Published</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-info/10">
                <CalendarDays className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-2xl font-bold">{upcomingEvents.length}</p>
                <p className="text-sm text-muted-foreground">Upcoming</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <Users className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{events.reduce((acc, e) => acc + (e.registration_count || 0), 0)}</p>
                <p className="text-sm text-muted-foreground">Registrations</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Reminders */}
      <UpcomingReminders />

      {/* View Toggle and Filters */}
      <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {Object.entries(eventTypeConfig).map(([key, config]) => (
                <SelectItem key={key} value={key}>{config.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-1 border border-border rounded-lg p-1">
            <Button
              variant={viewType === "list" ? "default" : "ghost"}
              size="sm"
              className="gap-1"
              onClick={() => setViewType("list")}
            >
              <List className="w-4 h-4" />
              List
            </Button>
            <Button
              variant={viewType === "calendar" ? "default" : "ghost"}
              size="sm"
              className="gap-1"
              onClick={() => setViewType("calendar")}
            >
              <LayoutGrid className="w-4 h-4" />
              Calendar
            </Button>
          </div>
        </div>
      </div>

      {/* Calendar View */}
      {viewType === "calendar" && (
        <EventCalendarView
          events={filteredEvents}
          reminders={reminders}
          registeredEventIds={registeredEventIds}
          onEventClick={(event) => {
            if (canManageEvents) {
              handleEdit(event);
            }
          }}
          onSetReminder={(event) => setReminderDialogEvent(event)}
          onEventReschedule={async (eventId, newDate) => {
            await updateEvent(eventId, { date: newDate });
          }}
          canReschedule={canManageEvents}
        />
      )}

      {/* Events Tabs - List View */}
      {viewType === "list" && (
        <Tabs defaultValue="upcoming">
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming ({upcomingEvents.length})</TabsTrigger>
            <TabsTrigger value="past">Past ({pastEvents.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="mt-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  canManage={canManageEvents}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onRegister={registerForEvent}
                  onCancelRegistration={cancelRegistration}
                />
              ))}
              {upcomingEvents.length === 0 && (
                <div className="col-span-full text-center py-12 text-muted-foreground">
                  No upcoming events found
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="past" className="mt-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {pastEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  canManage={canManageEvents}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onRegister={registerForEvent}
                  onCancelRegistration={cancelRegistration}
                  isPast
                />
              ))}
              {pastEvents.length === 0 && (
                <div className="col-span-full text-center py-12 text-muted-foreground">
                  No past events found
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      )}

      {/* Reminder Dialog for Calendar View */}
      {reminderDialogEvent && (
        <ReminderDialogWrapper
          event={reminderDialogEvent}
          onClose={() => setReminderDialogEvent(null)}
        />
      )}
    </div>
  );
}

function EventCard({
  event, 
  canManage, 
  onEdit, 
  onDelete, 
  onRegister, 
  onCancelRegistration,
  isPast = false 
}: { 
  event: Event; 
  canManage: boolean; 
  onEdit: (event: Event) => void; 
  onDelete: (id: string) => void;
  onRegister: (id: string) => void;
  onCancelRegistration: (id: string) => void;
  isPast?: boolean;
}) {
  const config = eventTypeConfig[event.event_type] || eventTypeConfig.event;
  const Icon = config.icon;

  return (
    <Card className={`relative overflow-hidden ${isPast ? 'opacity-75' : ''}`}>
      <div className={`absolute top-0 left-0 right-0 h-1 ${config.color.split(' ')[0]}`} />
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${config.color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <Badge variant="outline" className={config.color}>
              {config.label}
            </Badge>
          </div>
          <div className="flex items-center gap-1">
            {!event.is_published && (
              <Badge variant="secondary" className="text-xs">
                <EyeOff className="w-3 h-3 mr-1" />
                Draft
              </Badge>
            )}
            {canManage && (
              <>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(event)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => onDelete(event.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>
        </div>
        <CardTitle className="text-lg mt-2">{event.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {event.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>
        )}
        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {format(new Date(event.date), 'MMM d, yyyy')}
          </div>
          {event.start_time && (
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {event.start_time.slice(0, 5)}
              {event.end_time && ` - ${event.end_time.slice(0, 5)}`}
            </div>
          )}
          {event.location && (
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {event.location}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Users className="w-4 h-4" />
            {event.registration_count || 0}
            {event.capacity && ` / ${event.capacity}`}
          </div>
          <div className="flex items-center gap-2">
            {/* Reminder button for registered events */}
            {!isPast && event.is_registered && (
              <EventReminderDialog
                eventId={event.id}
                eventTitle={event.title}
                eventDate={event.date}
                eventTime={event.start_time}
              />
            )}
            {!isPast && event.is_published && (
              event.is_registered ? (
                <Button size="sm" variant="outline" onClick={() => onCancelRegistration(event.id)}>
                  Cancel
                </Button>
              ) : (
                <Button size="sm" variant="gradient" onClick={() => onRegister(event.id)}>
                  Register
                </Button>
              )
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Wrapper component for reminder dialog when opening from calendar
function ReminderDialogWrapper({ event, onClose }: { event: Event; onClose: () => void }) {
  const [selectedTime, setSelectedTime] = useState('60');
  const { setReminder, getReminder, removeReminder } = useEventNotifications();
  
  const currentReminder = getReminder(event.id);
  
  const reminderOptions = [
    { value: '15', label: '15 minutes before' },
    { value: '30', label: '30 minutes before' },
    { value: '60', label: '1 hour before' },
    { value: '120', label: '2 hours before' },
    { value: '1440', label: '1 day before' },
    { value: '10080', label: '1 week before' },
  ];

  const handleSetReminder = () => {
    setReminder(event.id, event.title, event.date, event.start_time, parseInt(selectedTime));
    onClose();
  };

  const handleRemoveReminder = () => {
    removeReminder(event.id);
    onClose();
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            Event Reminder
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="p-3 bg-muted/50 rounded-lg space-y-2">
            <h4 className="font-medium">{event.title}</h4>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {format(new Date(event.date), 'MMM d, yyyy')}
              </div>
              {event.start_time && (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {event.start_time}
                </div>
              )}
            </div>
          </div>

          {currentReminder && (
            <div className="flex items-center justify-between p-3 border rounded-lg bg-primary/5">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-primary" />
                <span className="text-sm">Current reminder set</span>
              </div>
              <Badge variant="secondary">
                {currentReminder.reminderTime < 60 
                  ? `${currentReminder.reminderTime} min` 
                  : currentReminder.reminderTime < 1440 
                    ? `${currentReminder.reminderTime / 60} hr`
                    : `${currentReminder.reminderTime / 1440} day`}
              </Badge>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="reminder-time">Remind me</Label>
            <Select value={selectedTime} onValueChange={setSelectedTime}>
              <SelectTrigger id="reminder-time">
                <SelectValue placeholder="Select time" />
              </SelectTrigger>
              <SelectContent>
                {reminderOptions.map(option => (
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
              Remove
            </Button>
          )}
          <Button onClick={handleSetReminder} className="gap-2" variant="gradient">
            <Bell className="w-4 h-4" />
            {currentReminder ? 'Update Reminder' : 'Set Reminder'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
