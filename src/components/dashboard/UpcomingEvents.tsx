import { Calendar, Clock, MapPin, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEvents } from "@/hooks/useEvents";
import { format } from "date-fns";
import { Link } from "react-router-dom";

const typeColors: Record<string, string> = {
  meeting: "bg-info/10 border-info/30 text-info",
  event: "bg-success/10 border-success/30 text-success",
  exam: "bg-warning/10 border-warning/30 text-warning",
  sports: "bg-accent/10 border-accent/30 text-accent",
  career: "bg-purple-500/10 border-purple-500/30 text-purple-600",
  holiday: "bg-muted border-muted-foreground/30 text-muted-foreground",
};

export function UpcomingEvents() {
  const { events, loading } = useEvents();
  
  // Get upcoming published events
  const upcomingEvents = events
    .filter(e => e.is_published && new Date(e.date) >= new Date())
    .slice(0, 4);

  if (loading) {
    return (
      <div className="bg-card rounded-xl shadow-md">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h3 className="font-semibold text-lg">Upcoming Events</h3>
            <p className="text-sm text-muted-foreground">Important dates & activities</p>
          </div>
        </div>
        <div className="p-8 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl shadow-md">
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div>
          <h3 className="font-semibold text-lg">Upcoming Events</h3>
          <p className="text-sm text-muted-foreground">Important dates & activities</p>
        </div>
        <Button variant="ghost" size="sm" className="gap-1" asChild>
          <Link to="/events">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </Button>
      </div>
      
      <div className="p-4 space-y-3">
        {upcomingEvents.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No upcoming events</p>
          </div>
        ) : (
          upcomingEvents.map((event) => (
            <div
              key={event.id}
              className={`p-4 rounded-lg border ${typeColors[event.event_type] || typeColors.event} transition-all duration-200 hover:shadow-sm`}
            >
              <h4 className="font-medium mb-2">{event.title}</h4>
              <div className="flex flex-wrap gap-4 text-sm opacity-80">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {format(new Date(event.date), 'MMM d, yyyy')}
                </div>
                {event.start_time && (
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {event.start_time.slice(0, 5)}
                  </div>
                )}
                {event.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {event.location}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
