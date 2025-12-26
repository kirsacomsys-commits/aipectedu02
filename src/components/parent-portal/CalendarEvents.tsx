import { useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Download,
  Printer,
  BookOpen,
  Trophy,
  Bus,
  Gift,
  Bell,
  Filter,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const events = [
  {
    id: 1,
    title: "Math Unit Test",
    date: "Dec 28, 2024",
    time: "9:00 AM",
    type: "exam",
    location: "Room 201",
    description: "Chapters 5-8: Algebra and Geometry",
  },
  {
    id: 2,
    title: "Science Fair",
    date: "Jan 5, 2025",
    time: "10:00 AM - 4:00 PM",
    type: "event",
    location: "School Auditorium",
    description: "Annual science fair with student projects",
  },
  {
    id: 3,
    title: "Parent-Teacher Meeting",
    date: "Jan 10, 2025",
    time: "2:00 PM - 6:00 PM",
    type: "meeting",
    location: "Individual Classrooms",
    description: "Q2 progress discussion",
  },
  {
    id: 4,
    title: "Winter Break",
    date: "Dec 23 - Jan 3",
    time: "All Day",
    type: "holiday",
    location: "-",
    description: "School closed for winter holidays",
  },
  {
    id: 5,
    title: "Basketball Tournament",
    date: "Jan 15, 2025",
    time: "3:00 PM",
    type: "sports",
    location: "Sports Complex",
    description: "Inter-school basketball competition",
  },
  {
    id: 6,
    title: "Field Trip - Museum",
    date: "Jan 20, 2025",
    time: "8:00 AM - 4:00 PM",
    type: "fieldtrip",
    location: "City Science Museum",
    description: "Educational trip for science students",
  },
];

const examSchedule = [
  { subject: "Mathematics", date: "Dec 28, 2024", time: "9:00 AM - 11:00 AM", room: "Room 201" },
  { subject: "Science", date: "Jan 6, 2025", time: "9:00 AM - 11:00 AM", room: "Room 105" },
  { subject: "English", date: "Jan 8, 2025", time: "9:00 AM - 11:00 AM", room: "Room 203" },
  { subject: "History", date: "Jan 10, 2025", time: "9:00 AM - 11:00 AM", room: "Room 301" },
];

const holidays = [
  { name: "Winter Break", dates: "Dec 23 - Jan 3, 2025", type: "vacation" },
  { name: "New Year's Day", dates: "Jan 1, 2025", type: "public" },
  { name: "Martin Luther King Jr. Day", dates: "Jan 20, 2025", type: "public" },
  { name: "Spring Break", dates: "Mar 15-22, 2025", type: "vacation" },
];

const extracurricular = [
  { activity: "Chess Club", day: "Monday", time: "3:30 PM - 5:00 PM", location: "Library" },
  { activity: "Art Workshop", day: "Tuesday", time: "3:30 PM - 5:00 PM", location: "Art Room" },
  { activity: "Basketball Practice", day: "Wednesday", time: "3:30 PM - 5:30 PM", location: "Gym" },
  { activity: "Music Class", day: "Thursday", time: "3:30 PM - 5:00 PM", location: "Music Room" },
  { activity: "Drama Club", day: "Friday", time: "3:30 PM - 5:00 PM", location: "Auditorium" },
];

const getEventIcon = (type: string) => {
  switch (type) {
    case "exam":
      return <BookOpen className="w-5 h-5" />;
    case "event":
      return <Gift className="w-5 h-5" />;
    case "meeting":
      return <Users className="w-5 h-5" />;
    case "holiday":
      return <Calendar className="w-5 h-5" />;
    case "sports":
      return <Trophy className="w-5 h-5" />;
    case "fieldtrip":
      return <Bus className="w-5 h-5" />;
    default:
      return <Calendar className="w-5 h-5" />;
  }
};

const getEventColor = (type: string) => {
  switch (type) {
    case "exam":
      return "border-destructive text-destructive bg-destructive/10";
    case "event":
      return "border-accent text-accent bg-accent/10";
    case "meeting":
      return "border-info text-info bg-info/10";
    case "holiday":
      return "border-success text-success bg-success/10";
    case "sports":
      return "border-warning text-warning bg-warning/10";
    case "fieldtrip":
      return "border-chart-3 text-chart-3 bg-chart-3/10";
    default:
      return "border-muted-foreground text-muted-foreground bg-muted";
  }
};

export default function CalendarEvents() {
  const [selectedMonth, setSelectedMonth] = useState("december");
  const [filterType, setFilterType] = useState("all");
  const [remindersEnabled, setRemindersEnabled] = useState(true);

  const filteredEvents = events.filter(
    (event) => filterType === "all" || event.type === filterType
  );

  const handleExportCalendar = () => {
    toast.success("Calendar exported successfully!");
  };

  const handlePrintCalendar = () => {
    toast.success("Preparing calendar for print...");
  };

  const handleSetReminder = (eventTitle: string) => {
    toast.success(`Reminder set for "${eventTitle}"`);
  };

  return (
    <div className="space-y-6">
      {/* Calendar Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="december">December 2024</SelectItem>
              <SelectItem value="january">January 2025</SelectItem>
              <SelectItem value="february">February 2025</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExportCalendar} className="gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
          <Button variant="outline" onClick={handlePrintCalendar} className="gap-2">
            <Printer className="w-4 h-4" />
            Print
          </Button>
        </div>
      </div>

      <Tabs defaultValue="events" className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="events">All Events</TabsTrigger>
          <TabsTrigger value="exams">Exam Schedule</TabsTrigger>
          <TabsTrigger value="meetings">PTM</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="holidays">Holidays</TabsTrigger>
        </TabsList>

        <TabsContent value="events" className="space-y-6">
          {/* Filter */}
          <div className="flex items-center gap-4">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Events</SelectItem>
                <SelectItem value="exam">Exams</SelectItem>
                <SelectItem value="event">Events</SelectItem>
                <SelectItem value="meeting">Meetings</SelectItem>
                <SelectItem value="holiday">Holidays</SelectItem>
                <SelectItem value="sports">Sports</SelectItem>
                <SelectItem value="fieldtrip">Field Trips</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Events List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Upcoming Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getEventColor(event.type)}`}>
                        {getEventIcon(event.type)}
                      </div>
                      <div>
                        <h4 className="font-semibold">{event.title}</h4>
                        <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {event.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {event.time}
                          </span>
                          {event.location !== "-" && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {event.location}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-4 sm:mt-0">
                      <Badge variant="outline" className={getEventColor(event.type)}>
                        {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleSetReminder(event.title)}
                      >
                        <Bell className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="exams" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Examination Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {examSchedule.map((exam, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 rounded-lg border border-destructive/20 bg-destructive/5"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-destructive/10 flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-destructive" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{exam.subject}</h4>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span>{exam.date}</span>
                          <span>•</span>
                          <span>{exam.time}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="border-destructive text-destructive">
                        {exam.room}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="meetings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Parent-Teacher Meetings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-6 rounded-lg border border-info/20 bg-info/5">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-lg bg-info/10 flex items-center justify-center">
                    <Users className="w-8 h-8 text-info" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold">Q2 Progress Meeting</h3>
                    <div className="flex flex-wrap items-center gap-4 mt-2 text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        January 10, 2025
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        2:00 PM - 6:00 PM
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        Individual Classrooms
                      </span>
                    </div>
                    <p className="mt-3 text-muted-foreground">
                      Discuss your child's academic progress, areas of improvement, and goals for Q3.
                    </p>
                    <div className="flex gap-3 mt-4">
                      <Button>Schedule Slot</Button>
                      <Button variant="outline" className="gap-2">
                        <Bell className="w-4 h-4" />
                        Set Reminder
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activities" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Extra-curricular Activities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {extracurricular.map((activity, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg border border-border"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                        <Trophy className="w-5 h-5 text-accent" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{activity.activity}</h4>
                        <p className="text-sm text-muted-foreground">{activity.day}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {activity.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {activity.location}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Sports Fixtures */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Upcoming Sports Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-4 rounded-lg border border-warning/20 bg-warning/5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-warning/10 flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-warning" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Basketball Tournament</h4>
                    <p className="text-sm text-muted-foreground">
                      Jan 15, 2025 • 3:00 PM • Sports Complex
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="holidays" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gift className="w-5 h-5" />
                Holiday Calendar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {holidays.map((holiday, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 rounded-lg border border-success/20 bg-success/5"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                        {holiday.type === "vacation" ? (
                          <Calendar className="w-5 h-5 text-success" />
                        ) : (
                          <Gift className="w-5 h-5 text-success" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold">{holiday.name}</h4>
                        <p className="text-sm text-muted-foreground">{holiday.dates}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-success text-success">
                      {holiday.type === "vacation" ? "Vacation" : "Holiday"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Reminder Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Event Reminders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                <div>
                  <p className="font-medium">Enable Event Reminders</p>
                  <p className="text-sm text-muted-foreground">
                    Get notified before important events and deadlines
                  </p>
                </div>
                <Switch checked={remindersEnabled} onCheckedChange={setRemindersEnabled} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
