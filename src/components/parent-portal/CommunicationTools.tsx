import { useState } from "react";
import {
  MessageSquare,
  Send,
  Phone,
  Video,
  Calendar,
  User,
  Search,
  Plus,
  Paperclip,
  Star,
  Bell,
  FileText,
  Users,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const teachers = [
  { id: 1, name: "Mr. Smith", subject: "Mathematics", email: "smith@school.edu", avatar: "MS" },
  { id: 2, name: "Ms. Johnson", subject: "Science", email: "johnson@school.edu", avatar: "JJ" },
  { id: 3, name: "Mrs. Davis", subject: "English", email: "davis@school.edu", avatar: "SD" },
  { id: 4, name: "Mr. Wilson", subject: "History", email: "wilson@school.edu", avatar: "MW" },
  { id: 5, name: "Ms. Brown", subject: "Art", email: "brown@school.edu", avatar: "AB" },
];

const messages = [
  {
    id: 1,
    from: "Mr. Smith",
    subject: "Math homework reminder",
    preview: "Just a reminder that the algebra problem set is due on Friday...",
    time: "2 hours ago",
    unread: true,
    starred: false,
    avatar: "MS",
  },
  {
    id: 2,
    from: "Principal Office",
    subject: "Parent-Teacher meeting scheduled",
    preview: "We're pleased to invite you to the upcoming parent-teacher meeting...",
    time: "1 day ago",
    unread: true,
    starred: true,
    avatar: "PO",
  },
  {
    id: 3,
    from: "Ms. Johnson",
    subject: "Science project update",
    preview: "Sarah has been doing great work on her science project...",
    time: "2 days ago",
    unread: false,
    starred: false,
    avatar: "JJ",
  },
  {
    id: 4,
    from: "School Admin",
    subject: "Holiday schedule announcement",
    preview: "Please note the updated holiday schedule for the upcoming break...",
    time: "3 days ago",
    unread: false,
    starred: true,
    avatar: "SA",
  },
];

const announcements = [
  {
    id: 1,
    title: "Annual Day Celebration",
    content: "We're excited to announce our Annual Day celebration on January 15th. All parents are cordially invited.",
    date: "Dec 20, 2024",
    priority: "high",
    category: "event",
  },
  {
    id: 2,
    title: "Winter Break Notice",
    content: "School will remain closed from December 23rd to January 3rd for winter break.",
    date: "Dec 18, 2024",
    priority: "medium",
    category: "notice",
  },
  {
    id: 3,
    title: "New Library Hours",
    content: "The school library will now be open until 6 PM on weekdays.",
    date: "Dec 15, 2024",
    priority: "low",
    category: "info",
  },
];

const supportTickets = [
  { id: "TKT001", subject: "Grade clarification needed", status: "open", date: "Dec 19, 2024" },
  { id: "TKT002", subject: "Bus route change request", status: "resolved", date: "Dec 10, 2024" },
];

const forumTopics = [
  { id: 1, title: "Tips for helping with homework", replies: 24, lastActivity: "1 hour ago" },
  { id: 2, title: "Extracurricular activities discussion", replies: 18, lastActivity: "3 hours ago" },
  { id: 3, title: "School lunch feedback", replies: 12, lastActivity: "1 day ago" },
];

export default function CommunicationTools() {
  const [selectedMessage, setSelectedMessage] = useState<typeof messages[0] | null>(null);
  const [composeDialogOpen, setComposeDialogOpen] = useState(false);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [newMessage, setNewMessage] = useState({ to: "", subject: "", content: "" });
  const [searchQuery, setSearchQuery] = useState("");

  const handleSendMessage = () => {
    toast.success("Message sent successfully!");
    setComposeDialogOpen(false);
    setNewMessage({ to: "", subject: "", content: "" });
  };

  const handleScheduleMeeting = () => {
    toast.success("Meeting scheduled successfully!");
    setScheduleDialogOpen(false);
  };

  const filteredMessages = messages.filter(
    (msg) =>
      msg.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Dialog open={composeDialogOpen} onOpenChange={setComposeDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Compose Message
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>New Message</DialogTitle>
              <DialogDescription>Send a message to teachers or school staff.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>To</Label>
                <Select
                  value={newMessage.to}
                  onValueChange={(value) => setNewMessage({ ...newMessage, to: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select recipient" />
                  </SelectTrigger>
                  <SelectContent>
                    {teachers.map((teacher) => (
                      <SelectItem key={teacher.id} value={teacher.email}>
                        {teacher.name} - {teacher.subject}
                      </SelectItem>
                    ))}
                    <SelectItem value="admin@school.edu">School Admin</SelectItem>
                    <SelectItem value="principal@school.edu">Principal Office</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input
                  placeholder="Enter subject..."
                  value={newMessage.subject}
                  onChange={(e) => setNewMessage({ ...newMessage, subject: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea
                  placeholder="Type your message..."
                  className="min-h-[150px]"
                  value={newMessage.content}
                  onChange={(e) => setNewMessage({ ...newMessage, content: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="gap-1">
                  <Paperclip className="w-4 h-4" />
                  Attach File
                </Button>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setComposeDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSendMessage} className="gap-2">
                <Send className="w-4 h-4" />
                Send
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={scheduleDialogOpen} onOpenChange={setScheduleDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Calendar className="w-4 h-4" />
              Schedule Meeting
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Schedule Meeting</DialogTitle>
              <DialogDescription>Request a meeting with a teacher.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Select Teacher</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a teacher" />
                  </SelectTrigger>
                  <SelectContent>
                    {teachers.map((teacher) => (
                      <SelectItem key={teacher.id} value={teacher.id.toString()}>
                        {teacher.name} - {teacher.subject}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Preferred Date</Label>
                  <Input type="date" />
                </div>
                <div className="space-y-2">
                  <Label>Preferred Time</Label>
                  <Input type="time" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Meeting Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in-person">In Person</SelectItem>
                    <SelectItem value="video">Video Call</SelectItem>
                    <SelectItem value="phone">Phone Call</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Purpose</Label>
                <Textarea placeholder="Brief description of the meeting purpose..." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setScheduleDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleScheduleMeeting}>Request Meeting</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button variant="outline" className="gap-2">
          <Video className="w-4 h-4" />
          Video Conference
        </Button>
      </div>

      <Tabs defaultValue="messages" className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="teachers">Contact Directory</TabsTrigger>
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
          <TabsTrigger value="forum">Parent Forum</TabsTrigger>
          <TabsTrigger value="support">Support</TabsTrigger>
        </TabsList>

        <TabsContent value="messages" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Messages
                </CardTitle>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search messages..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-2">
                  {filteredMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex items-start gap-4 p-4 rounded-lg border cursor-pointer transition-colors ${
                        message.unread
                          ? "bg-accent/5 border-accent/20"
                          : "border-border hover:bg-muted/30"
                      } ${selectedMessage?.id === message.id ? "ring-2 ring-accent" : ""}`}
                      onClick={() => setSelectedMessage(message)}
                    >
                      <Avatar>
                        <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${message.avatar}`} />
                        <AvatarFallback>{message.avatar}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`font-medium truncate ${message.unread ? "" : "text-muted-foreground"}`}>
                            {message.from}
                          </p>
                          <div className="flex items-center gap-2 shrink-0">
                            {message.starred && <Star className="w-4 h-4 text-warning fill-warning" />}
                            <span className="text-xs text-muted-foreground">{message.time}</span>
                          </div>
                        </div>
                        <p className={`text-sm ${message.unread ? "font-medium" : "text-muted-foreground"}`}>
                          {message.subject}
                        </p>
                        <p className="text-sm text-muted-foreground truncate">{message.preview}</p>
                      </div>
                      {message.unread && (
                        <div className="w-2 h-2 rounded-full bg-accent shrink-0 mt-2" />
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="teachers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Teacher Contact Directory
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {teachers.map((teacher) => (
                  <div
                    key={teacher.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-border"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${teacher.name}`} />
                        <AvatarFallback>{teacher.avatar}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{teacher.name}</p>
                        <p className="text-sm text-muted-foreground">{teacher.subject}</p>
                        <p className="text-xs text-muted-foreground">{teacher.email}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon">
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Video className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="announcements" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                School Announcements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {announcements.map((announcement) => (
                  <div
                    key={announcement.id}
                    className="p-4 rounded-lg border border-border"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold">{announcement.title}</h4>
                          <Badge
                            variant="outline"
                            className={
                              announcement.priority === "high"
                                ? "border-destructive text-destructive"
                                : announcement.priority === "medium"
                                ? "border-warning text-warning"
                                : "border-info text-info"
                            }
                          >
                            {announcement.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{announcement.content}</p>
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {announcement.date}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forum" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Parent-Teacher Forum
              </CardTitle>
              <Button size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                New Topic
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {forumTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/30 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                        <MessageSquare className="w-5 h-5 text-accent" />
                      </div>
                      <div>
                        <p className="font-medium">{topic.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {topic.replies} replies • Last activity {topic.lastActivity}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">{topic.replies} replies</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="support" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Support Tickets
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {supportTickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-border"
                    >
                      <div>
                        <p className="font-mono text-xs text-muted-foreground">{ticket.id}</p>
                        <p className="font-medium">{ticket.subject}</p>
                        <p className="text-sm text-muted-foreground">{ticket.date}</p>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          ticket.status === "open"
                            ? "border-warning text-warning"
                            : "border-success text-success"
                        }
                      >
                        {ticket.status === "open" ? (
                          <Clock className="w-3 h-3 mr-1" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                        )}
                        {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                      </Badge>
                    </div>
                  ))}
                </div>
                <Button className="w-full mt-4 gap-2">
                  <Plus className="w-4 h-4" />
                  Create New Ticket
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Quick Feedback
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="suggestion">Suggestion</SelectItem>
                        <SelectItem value="complaint">Complaint</SelectItem>
                        <SelectItem value="appreciation">Appreciation</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Your Feedback</Label>
                    <Textarea placeholder="Share your thoughts..." className="min-h-[100px]" />
                  </div>
                  <Button className="w-full gap-2">
                    <Send className="w-4 h-4" />
                    Submit Feedback
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
