import { Calendar, Clock, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const events = [
  {
    id: 1,
    title: "Parent-Teacher Meeting",
    date: "Dec 22, 2025",
    time: "10:00 AM",
    location: "Main Hall",
    type: "meeting",
  },
  {
    id: 2,
    title: "Annual Sports Day",
    date: "Dec 28, 2025",
    time: "9:00 AM",
    location: "Sports Ground",
    type: "event",
  },
  {
    id: 3,
    title: "Mid-Term Exams Begin",
    date: "Jan 5, 2026",
    time: "8:00 AM",
    location: "All Classrooms",
    type: "exam",
  },
  {
    id: 4,
    title: "Science Fair",
    date: "Jan 15, 2026",
    time: "11:00 AM",
    location: "Science Block",
    type: "event",
  },
];

const typeColors = {
  meeting: "bg-info/10 border-info/30 text-info",
  event: "bg-success/10 border-success/30 text-success",
  exam: "bg-warning/10 border-warning/30 text-warning",
};

export function UpcomingEvents() {
  return (
    <div className="bg-card rounded-xl shadow-md">
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div>
          <h3 className="font-semibold text-lg">Upcoming Events</h3>
          <p className="text-sm text-muted-foreground">Important dates & activities</p>
        </div>
        <Button variant="ghost" size="sm" className="gap-1">
          View Calendar <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
      
      <div className="p-4 space-y-3">
        {events.map((event) => (
          <div
            key={event.id}
            className={`p-4 rounded-lg border ${typeColors[event.type as keyof typeof typeColors]} transition-all duration-200 hover:shadow-sm`}
          >
            <h4 className="font-medium mb-2">{event.title}</h4>
            <div className="flex flex-wrap gap-4 text-sm opacity-80">
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {event.date}
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {event.time}
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {event.location}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
