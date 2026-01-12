import { useState, useMemo } from "react";
import {
  Bell,
  BellRing,
  Mail,
  Calendar,
  FileText,
  GraduationCap,
  CreditCard,
  Megaphone,
  Check,
  CheckCheck,
  Trash2,
  Filter,
  Loader2,
  Inbox,
  Clock,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useNotifications, Notification, NotificationType } from "@/hooks/useNotifications";

const notificationTypeConfig: Record<
  string,
  { icon: any; color: string; label: string }
> = {
  email: {
    icon: Mail,
    color: "bg-info/10 text-info border-info/20",
    label: "Email",
  },
  push: {
    icon: Bell,
    color: "bg-accent/10 text-accent border-accent/20",
    label: "Push",
  },
  reminder: {
    icon: BellRing,
    color: "bg-warning/10 text-warning border-warning/20",
    label: "Reminder",
  },
  event_reminder: {
    icon: Calendar,
    color: "bg-success/10 text-success border-success/20",
    label: "Event",
  },
  assignment_due: {
    icon: FileText,
    color: "bg-warning/10 text-warning border-warning/20",
    label: "Assignment",
  },
  quiz_available: {
    icon: GraduationCap,
    color: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    label: "Quiz",
  },
  announcement: {
    icon: Megaphone,
    color: "bg-accent/10 text-accent border-accent/20",
    label: "Announcement",
  },
  fee_reminder: {
    icon: CreditCard,
    color: "bg-destructive/10 text-destructive border-destructive/20",
    label: "Fee",
  },
  grade_update: {
    icon: GraduationCap,
    color: "bg-success/10 text-success border-success/20",
    label: "Grade",
  },
};

const sourceConfig: Record<string, { label: string; color: string }> = {
  email: { label: "Email", color: "bg-info/20 text-info" },
  push: { label: "Push", color: "bg-accent/20 text-accent" },
  system: { label: "System", color: "bg-muted text-muted-foreground" },
};

export default function NotificationCenter() {
  const {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();
  
  const [filterType, setFilterType] = useState<string>("all");
  const [filterSource, setFilterSource] = useState<string>("all");

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      const matchesType = filterType === "all" || n.type === filterType;
      const matchesSource = filterSource === "all" || n.source === filterSource;
      return matchesType && matchesSource;
    });
  }, [notifications, filterType, filterSource]);

  const unreadNotifications = filteredNotifications.filter((n) => !n.read);
  const readNotifications = filteredNotifications.filter((n) => n.read);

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
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Bell className="w-7 h-7 text-primary" />
            Notification Center
          </h1>
          <p className="text-muted-foreground mt-1">
            All your notifications in one place
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" className="gap-2" onClick={markAllAsRead}>
            <CheckCheck className="w-4 h-4" />
            Mark all as read
            <Badge variant="secondary">{unreadCount}</Badge>
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Inbox className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{notifications.length}</p>
                <p className="text-sm text-muted-foreground">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <BellRing className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{unreadCount}</p>
                <p className="text-sm text-muted-foreground">Unread</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-info/10">
                <Mail className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {notifications.filter((n) => n.source === "email").length}
                </p>
                <p className="text-sm text-muted-foreground">Emails</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <Calendar className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {notifications.filter((n) => n.type === "event_reminder").length}
                </p>
                <p className="text-sm text-muted-foreground">Events</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filters:</span>
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {Object.entries(notificationTypeConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterSource} onValueChange={setFilterSource}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All sources" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                {Object.entries(sourceConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Notifications List */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">
            All ({filteredNotifications.length})
          </TabsTrigger>
          <TabsTrigger value="unread">
            Unread ({unreadNotifications.length})
          </TabsTrigger>
          <TabsTrigger value="read">
            Read ({readNotifications.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <NotificationList
            notifications={filteredNotifications}
            onMarkAsRead={markAsRead}
            onDelete={deleteNotification}
          />
        </TabsContent>

        <TabsContent value="unread">
          <NotificationList
            notifications={unreadNotifications}
            onMarkAsRead={markAsRead}
            onDelete={deleteNotification}
          />
        </TabsContent>

        <TabsContent value="read">
          <NotificationList
            notifications={readNotifications}
            onMarkAsRead={markAsRead}
            onDelete={deleteNotification}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function NotificationList({
  notifications,
  onMarkAsRead,
  onDelete,
}: {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  if (notifications.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Inbox className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground">
            No notifications
          </h3>
          <p className="text-sm text-muted-foreground/70 mt-1">
            You're all caught up!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <ScrollArea className="h-[600px]">
        <div className="divide-y divide-border">
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onMarkAsRead={onMarkAsRead}
              onDelete={onDelete}
            />
          ))}
        </div>
      </ScrollArea>
    </Card>
  );
}

function NotificationItem({
  notification,
  onMarkAsRead,
  onDelete,
}: {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const config = notificationTypeConfig[notification.type] || notificationTypeConfig.email;
  const source = sourceConfig[notification.source] || sourceConfig.system;
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "p-4 hover:bg-muted/50 transition-colors cursor-pointer group",
        !notification.read && "bg-primary/5"
      )}
      onClick={() => !notification.read && onMarkAsRead(notification.id)}
    >
      <div className="flex gap-4">
        {/* Icon */}
        <div
          className={cn(
            "p-2 rounded-lg shrink-0 h-fit",
            config.color.split(" ")[0]
          )}
        >
          <Icon className={cn("w-5 h-5", config.color.split(" ")[1])} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h4
                className={cn(
                  "font-medium",
                  !notification.read && "text-foreground",
                  notification.read && "text-muted-foreground"
                )}
              >
                {notification.title}
              </h4>
              {!notification.read && (
                <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              {!notification.read && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMarkAsRead(notification.id);
                  }}
                >
                  <Check className="w-4 h-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(notification.id);
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <p
            className={cn(
              "text-sm mt-1 line-clamp-2",
              notification.read ? "text-muted-foreground/70" : "text-muted-foreground"
            )}
          >
            {notification.message}
          </p>

          <div className="flex items-center gap-3 mt-2">
            <Badge
              variant="outline"
              className={cn("text-xs", config.color)}
            >
              {config.label}
            </Badge>
            <Badge
              variant="secondary"
              className={cn("text-xs", source.color)}
            >
              {source.label}
            </Badge>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDistanceToNow(new Date(notification.created_at), {
                addSuffix: true,
              })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
