import { useState, useMemo } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  isToday,
  parseISO,
} from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  CalendarDays,
  LayoutGrid,
  List,
  Clock,
  MapPin,
  Users,
  Bell,
  BellRing,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Event } from "@/hooks/useEvents";
import { EventReminder } from "@/hooks/useEventNotifications";

type ViewMode = "month" | "week" | "day";

interface EventCalendarViewProps {
  events: Event[];
  reminders: EventReminder[];
  registeredEventIds: string[];
  onEventClick?: (event: Event) => void;
  onSetReminder?: (event: Event) => void;
}

const eventTypeColors: Record<string, { bg: string; border: string; text: string }> = {
  event: { bg: "bg-accent/20", border: "border-accent", text: "text-accent" },
  meeting: { bg: "bg-info/20", border: "border-info", text: "text-info" },
  exam: { bg: "bg-warning/20", border: "border-warning", text: "text-warning" },
  sports: { bg: "bg-success/20", border: "border-success", text: "text-success" },
  career: { bg: "bg-purple-500/20", border: "border-purple-500", text: "text-purple-500" },
  holiday: { bg: "bg-muted", border: "border-muted-foreground", text: "text-muted-foreground" },
};

export function EventCalendarView({
  events,
  reminders,
  registeredEventIds,
  onEventClick,
  onSetReminder,
}: EventCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("month");

  // Navigation handlers
  const navigatePrevious = () => {
    switch (viewMode) {
      case "month":
        setCurrentDate(subMonths(currentDate, 1));
        break;
      case "week":
        setCurrentDate(subWeeks(currentDate, 1));
        break;
      case "day":
        setCurrentDate(subDays(currentDate, 1));
        break;
    }
  };

  const navigateNext = () => {
    switch (viewMode) {
      case "month":
        setCurrentDate(addMonths(currentDate, 1));
        break;
      case "week":
        setCurrentDate(addWeeks(currentDate, 1));
        break;
      case "day":
        setCurrentDate(addDays(currentDate, 1));
        break;
    }
  };

  const goToToday = () => setCurrentDate(new Date());

  // Get events for a specific date
  const getEventsForDate = (date: Date) => {
    return events.filter((event) => isSameDay(parseISO(event.date), date));
  };

  // Check if event has reminder
  const hasReminder = (eventId: string) => {
    return reminders.some((r) => r.eventId === eventId);
  };

  // Check if user is registered for event
  const isRegistered = (eventId: string) => {
    return registeredEventIds.includes(eventId);
  };

  // Get title based on view mode
  const getTitle = () => {
    switch (viewMode) {
      case "month":
        return format(currentDate, "MMMM yyyy");
      case "week":
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
        const weekEnd = endOfWeek(currentDate, { weekStartsOn: 0 });
        return `${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d, yyyy")}`;
      case "day":
        return format(currentDate, "EEEE, MMMM d, yyyy");
    }
  };

  // Generate days based on view mode
  const days = useMemo(() => {
    switch (viewMode) {
      case "month": {
        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(currentDate);
        const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
        const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
        return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
      }
      case "week": {
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
        const weekEnd = endOfWeek(currentDate, { weekStartsOn: 0 });
        return eachDayOfInterval({ start: weekStart, end: weekEnd });
      }
      case "day": {
        return [currentDate];
      }
    }
  }, [currentDate, viewMode]);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-primary" />
            Calendar View
          </CardTitle>
          
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
            <TabsList className="grid grid-cols-3 w-[200px]">
              <TabsTrigger value="month" className="text-xs">
                <LayoutGrid className="w-3 h-3 mr-1" />
                Month
              </TabsTrigger>
              <TabsTrigger value="week" className="text-xs">
                <CalendarDays className="w-3 h-3 mr-1" />
                Week
              </TabsTrigger>
              <TabsTrigger value="day" className="text-xs">
                <List className="w-3 h-3 mr-1" />
                Day
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={navigatePrevious}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={navigateNext}>
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={goToToday}>
              Today
            </Button>
          </div>
          <h2 className="text-lg font-semibold">{getTitle()}</h2>
        </div>
      </CardHeader>

      <CardContent className="p-0 sm:p-4">
        {viewMode === "month" && (
          <MonthView
            days={days}
            currentDate={currentDate}
            getEventsForDate={getEventsForDate}
            hasReminder={hasReminder}
            isRegistered={isRegistered}
            onEventClick={onEventClick}
            onSetReminder={onSetReminder}
          />
        )}
        {viewMode === "week" && (
          <WeekView
            days={days}
            getEventsForDate={getEventsForDate}
            hasReminder={hasReminder}
            isRegistered={isRegistered}
            onEventClick={onEventClick}
            onSetReminder={onSetReminder}
          />
        )}
        {viewMode === "day" && (
          <DayView
            date={currentDate}
            events={getEventsForDate(currentDate)}
            hasReminder={hasReminder}
            isRegistered={isRegistered}
            onEventClick={onEventClick}
            onSetReminder={onSetReminder}
          />
        )}
      </CardContent>

      {/* Legend */}
      <div className="p-4 border-t border-border bg-muted/30">
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-primary ring-2 ring-primary/30" />
            <span>Registered</span>
          </div>
          <div className="flex items-center gap-1">
            <BellRing className="w-3 h-3 text-warning" />
            <span>Reminder Set</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-accent/20 border border-accent" />
            <span>Event</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-info/20 border border-info" />
            <span>Meeting</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-warning/20 border border-warning" />
            <span>Exam</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-success/20 border border-success" />
            <span>Sports</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

// Month View Component
function MonthView({
  days,
  currentDate,
  getEventsForDate,
  hasReminder,
  isRegistered,
  onEventClick,
  onSetReminder,
}: {
  days: Date[];
  currentDate: Date;
  getEventsForDate: (date: Date) => Event[];
  hasReminder: (eventId: string) => boolean;
  isRegistered: (eventId: string) => boolean;
  onEventClick?: (event: Event) => void;
  onSetReminder?: (event: Event) => void;
}) {
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[600px]">
        {/* Week day headers */}
        <div className="grid grid-cols-7 border-b border-border">
          {weekDays.map((day) => (
            <div
              key={day}
              className="p-2 text-center text-xs font-medium text-muted-foreground uppercase"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7">
          {days.map((day, idx) => {
            const dayEvents = getEventsForDate(day);
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isDayToday = isToday(day);

            return (
              <div
                key={idx}
                className={cn(
                  "min-h-[100px] p-1 border-b border-r border-border",
                  !isCurrentMonth && "bg-muted/30",
                  idx % 7 === 0 && "border-l"
                )}
              >
                <div
                  className={cn(
                    "text-sm font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full",
                    isDayToday && "bg-primary text-primary-foreground",
                    !isCurrentMonth && "text-muted-foreground"
                  )}
                >
                  {format(day, "d")}
                </div>

                <div className="space-y-0.5">
                  {dayEvents.slice(0, 3).map((event) => (
                    <EventPill
                      key={event.id}
                      event={event}
                      hasReminder={hasReminder(event.id)}
                      isRegistered={isRegistered(event.id)}
                      onClick={onEventClick}
                      onSetReminder={onSetReminder}
                      compact
                    />
                  ))}
                  {dayEvents.length > 3 && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <button className="text-xs text-primary hover:underline w-full text-left px-1">
                          +{dayEvents.length - 3} more
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-64 p-2" align="start">
                        <ScrollArea className="max-h-48">
                          <div className="space-y-1">
                            {dayEvents.map((event) => (
                              <EventPill
                                key={event.id}
                                event={event}
                                hasReminder={hasReminder(event.id)}
                                isRegistered={isRegistered(event.id)}
                                onClick={onEventClick}
                                onSetReminder={onSetReminder}
                              />
                            ))}
                          </div>
                        </ScrollArea>
                      </PopoverContent>
                    </Popover>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Week View Component
function WeekView({
  days,
  getEventsForDate,
  hasReminder,
  isRegistered,
  onEventClick,
  onSetReminder,
}: {
  days: Date[];
  getEventsForDate: (date: Date) => Event[];
  hasReminder: (eventId: string) => boolean;
  isRegistered: (eventId: string) => boolean;
  onEventClick?: (event: Event) => void;
  onSetReminder?: (event: Event) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[600px] grid grid-cols-7 gap-2 p-2">
        {days.map((day, idx) => {
          const dayEvents = getEventsForDate(day);
          const isDayToday = isToday(day);

          return (
            <div
              key={idx}
              className={cn(
                "rounded-lg border border-border p-2 min-h-[200px]",
                isDayToday && "ring-2 ring-primary bg-primary/5"
              )}
            >
              <div className="text-center mb-2">
                <div className="text-xs text-muted-foreground uppercase">
                  {format(day, "EEE")}
                </div>
                <div
                  className={cn(
                    "text-lg font-semibold",
                    isDayToday && "text-primary"
                  )}
                >
                  {format(day, "d")}
                </div>
              </div>

              <ScrollArea className="h-[150px]">
                <div className="space-y-1">
                  {dayEvents.map((event) => (
                    <EventPill
                      key={event.id}
                      event={event}
                      hasReminder={hasReminder(event.id)}
                      isRegistered={isRegistered(event.id)}
                      onClick={onEventClick}
                      onSetReminder={onSetReminder}
                    />
                  ))}
                  {dayEvents.length === 0 && (
                    <div className="text-xs text-muted-foreground text-center py-4">
                      No events
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Day View Component
function DayView({
  date,
  events,
  hasReminder,
  isRegistered,
  onEventClick,
  onSetReminder,
}: {
  date: Date;
  events: Event[];
  hasReminder: (eventId: string) => boolean;
  isRegistered: (eventId: string) => boolean;
  onEventClick?: (event: Event) => void;
  onSetReminder?: (event: Event) => void;
}) {
  const isDayToday = isToday(date);

  // Sort events by start time
  const sortedEvents = [...events].sort((a, b) => {
    if (!a.start_time && !b.start_time) return 0;
    if (!a.start_time) return 1;
    if (!b.start_time) return -1;
    return a.start_time.localeCompare(b.start_time);
  });

  return (
    <div className="p-4">
      <div
        className={cn(
          "text-center mb-6 p-4 rounded-lg",
          isDayToday ? "bg-primary/10" : "bg-muted/50"
        )}
      >
        <div className="text-sm text-muted-foreground uppercase">
          {format(date, "EEEE")}
        </div>
        <div
          className={cn(
            "text-4xl font-bold",
            isDayToday && "text-primary"
          )}
        >
          {format(date, "d")}
        </div>
        <div className="text-sm text-muted-foreground">
          {format(date, "MMMM yyyy")}
        </div>
        {isDayToday && (
          <Badge className="mt-2" variant="default">
            Today
          </Badge>
        )}
      </div>

      <div className="space-y-3">
        {sortedEvents.length > 0 ? (
          sortedEvents.map((event) => (
            <DayEventCard
              key={event.id}
              event={event}
              hasReminder={hasReminder(event.id)}
              isRegistered={isRegistered(event.id)}
              onClick={onEventClick}
              onSetReminder={onSetReminder}
            />
          ))
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <CalendarIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No events scheduled for this day</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Event Pill Component (for month/week views)
function EventPill({
  event,
  hasReminder,
  isRegistered,
  onClick,
  onSetReminder,
  compact = false,
}: {
  event: Event;
  hasReminder: boolean;
  isRegistered: boolean;
  onClick?: (event: Event) => void;
  onSetReminder?: (event: Event) => void;
  compact?: boolean;
}) {
  const colors = eventTypeColors[event.event_type] || eventTypeColors.event;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={() => onClick?.(event)}
            className={cn(
              "w-full text-left rounded px-1.5 py-0.5 text-xs truncate transition-all",
              "border-l-2 hover:opacity-80",
              colors.bg,
              colors.border,
              isRegistered && "ring-1 ring-primary/50"
            )}
          >
            <div className="flex items-center gap-1">
              {isRegistered && (
                <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
              )}
              {hasReminder && (
                <BellRing className="w-2.5 h-2.5 text-warning shrink-0" />
              )}
              <span className="truncate">{event.title}</span>
              {!compact && event.start_time && (
                <span className="text-muted-foreground ml-auto shrink-0">
                  {event.start_time}
                </span>
              )}
            </div>
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-medium">{event.title}</p>
            {event.start_time && (
              <p className="text-xs flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {event.start_time}
                {event.end_time && ` - ${event.end_time}`}
              </p>
            )}
            {event.location && (
              <p className="text-xs flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {event.location}
              </p>
            )}
            <div className="flex items-center gap-2 text-xs">
              {isRegistered && (
                <Badge variant="default" className="text-[10px] h-4">
                  Registered
                </Badge>
              )}
              {hasReminder && (
                <Badge variant="secondary" className="text-[10px] h-4">
                  <BellRing className="w-2.5 h-2.5 mr-0.5" />
                  Reminder
                </Badge>
              )}
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Day Event Card Component (for day view)
function DayEventCard({
  event,
  hasReminder,
  isRegistered,
  onClick,
  onSetReminder,
}: {
  event: Event;
  hasReminder: boolean;
  isRegistered: boolean;
  onClick?: (event: Event) => void;
  onSetReminder?: (event: Event) => void;
}) {
  const colors = eventTypeColors[event.event_type] || eventTypeColors.event;

  return (
    <div
      onClick={() => onClick?.(event)}
      className={cn(
        "rounded-lg border p-4 cursor-pointer transition-all hover:shadow-md",
        "border-l-4",
        colors.border,
        isRegistered && "ring-2 ring-primary/30 bg-primary/5"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold">{event.title}</h3>
            {isRegistered && (
              <Badge variant="default" className="text-xs">
                Registered
              </Badge>
            )}
            {hasReminder && (
              <Badge variant="secondary" className="text-xs">
                <BellRing className="w-3 h-3 mr-1" />
                Reminder
              </Badge>
            )}
          </div>

          {event.description && (
            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
              {event.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            {event.start_time && (
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {event.start_time}
                {event.end_time && ` - ${event.end_time}`}
              </span>
            )}
            {event.location && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {event.location}
              </span>
            )}
            {event.capacity && (
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                {event.registration_count || 0}/{event.capacity}
              </span>
            )}
          </div>
        </div>

        {onSetReminder && !hasReminder && isRegistered && (
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              onSetReminder(event);
            }}
          >
            <Bell className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
