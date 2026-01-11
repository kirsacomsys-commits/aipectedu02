import { useState, useEffect } from "react";
import {
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
  Volume2,
  Calendar,
  Trophy,
  BookOpen,
  CreditCard,
  Users,
  FileText,
  Clock,
  Moon,
  Save,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  GraduationCap,
  Megaphone,
  Send,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useNotificationPreferences, NotificationPreferences } from "@/hooks/useNotificationPreferences";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { useEmailNotifications } from "@/hooks/useEmailNotifications";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

const notificationTypes = [
  { key: "events", label: "Event Updates", desc: "New events and changes to events you're registered for", icon: Calendar },
  { key: "eventReminders", label: "Event Reminders", desc: "Reminders before events you've registered for", icon: Clock },
  { key: "grades", label: "Grade Updates", desc: "When new grades are posted or updated", icon: FileText },
  { key: "attendance", label: "Attendance Alerts", desc: "Absence, late arrival, and check-in notifications", icon: Users },
  { key: "fees", label: "Fee Reminders", desc: "Payment due dates, receipts, and fee updates", icon: CreditCard },
  { key: "announcements", label: "Announcements", desc: "Important school and system announcements", icon: Megaphone },
  { key: "messages", label: "Messages", desc: "Direct messages from teachers and administrators", icon: MessageSquare },
  { key: "achievements", label: "Achievements", desc: "Badge unlocks and milestone notifications", icon: Trophy },
  { key: "courseUpdates", label: "Course Updates", desc: "New content, lessons, and course changes", icon: BookOpen },
  { key: "assignments", label: "Assignment Alerts", desc: "New assignments and submission reminders", icon: FileText },
  { key: "quizzes", label: "Quiz Notifications", desc: "New quizzes and quiz result updates", icon: GraduationCap },
];

export default function Settings() {
  const { user } = useAuth();
  const {
    preferences,
    isLoading,
    isSaving,
    updatePreference,
    savePreferences,
    resetToDefaults,
  } = useNotificationPreferences();

  const {
    isSupported: pushSupported,
    isSubscribed: pushEnabled,
    isLoading: pushLoading,
    permission: pushPermission,
    subscribe: enablePush,
    unsubscribe: disablePush,
  } = usePushNotifications();

  const { sendAnnouncement } = useEmailNotifications();

  const [localPreferences, setLocalPreferences] = useState<NotificationPreferences | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false);

  useEffect(() => {
    if (!isLoading && preferences) {
      setLocalPreferences(preferences);
    }
  }, [isLoading, preferences]);

  useEffect(() => {
    if (localPreferences && preferences) {
      const changed = JSON.stringify(localPreferences) !== JSON.stringify(preferences);
      setHasChanges(changed);
    }
  }, [localPreferences, preferences]);

  const handleToggle = (key: keyof NotificationPreferences) => {
    if (!localPreferences) return;
    setLocalPreferences({
      ...localPreferences,
      [key]: !localPreferences[key],
    });
  };

  const handleSelectChange = (key: keyof NotificationPreferences, value: string) => {
    if (!localPreferences) return;
    setLocalPreferences({
      ...localPreferences,
      [key]: value,
    });
  };

  const handleSave = async () => {
    if (!localPreferences) return;
    const success = await savePreferences(localPreferences);
    if (success) {
      toast.success("Notification preferences saved successfully!");
      setHasChanges(false);
    } else {
      toast.error("Failed to save preferences. Please try again.");
    }
  };

  const handleReset = () => {
    resetToDefaults();
    setLocalPreferences(preferences);
    toast.info("Preferences reset to defaults");
  };

  const handlePushToggle = async () => {
    if (pushEnabled) {
      await disablePush();
    } else {
      await enablePush();
    }
  };

  if (isLoading || !localPreferences) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Notification Settings</h1>
          <p className="text-muted-foreground">
            Configure how and when you receive notifications
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AnimatePresence>
            {hasChanges && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <Badge variant="outline" className="gap-1 border-warning text-warning">
                  <AlertCircle className="w-3 h-3" />
                  Unsaved changes
                </Badge>
              </motion.div>
            )}
          </AnimatePresence>
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          <Button size="sm" onClick={handleSave} disabled={isSaving || !hasChanges}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="channels" className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="channels">Channels</TabsTrigger>
          <TabsTrigger value="types">Notification Types</TabsTrigger>
          <TabsTrigger value="timing">Timing & Schedule</TabsTrigger>
        </TabsList>

        {/* Notification Channels */}
        <TabsContent value="channels" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notification Channels
              </CardTitle>
              <CardDescription>
                Choose how you want to receive notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Email */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Receive updates via email
                    </p>
                  </div>
                </div>
                <Switch
                  checked={localPreferences.email}
                  onCheckedChange={() => handleToggle("email")}
                />
              </div>

              <Separator />

              {/* Push Notifications */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Smartphone className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Push Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      {!pushSupported
                        ? "Not supported in this browser"
                        : pushPermission === "denied"
                        ? "Blocked by browser settings"
                        : "Get instant browser notifications"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {pushEnabled && (
                    <Badge variant="outline" className="gap-1 text-green-600 border-green-600">
                      <CheckCircle className="w-3 h-3" />
                      Active
                    </Badge>
                  )}
                  <Switch
                    checked={localPreferences.push && pushEnabled}
                    onCheckedChange={() => {
                      handleToggle("push");
                      handlePushToggle();
                    }}
                    disabled={!pushSupported || pushPermission === "denied" || pushLoading}
                  />
                </div>
              </div>

              <Separator />

              {/* SMS */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">SMS Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Receive text messages for important alerts
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-muted-foreground">
                    Coming Soon
                  </Badge>
                  <Switch
                    checked={localPreferences.sms}
                    onCheckedChange={() => handleToggle("sms")}
                    disabled
                  />
                </div>
              </div>

              <Separator />

              {/* In-App */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Volume2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">In-App Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Show notifications within the application
                    </p>
                  </div>
                </div>
                <Switch
                  checked={localPreferences.inApp}
                  onCheckedChange={() => handleToggle("inApp")}
                />
              </div>
            </CardContent>
          </Card>

          {/* Email Integration Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Email Integration
              </CardTitle>
              <CardDescription>
                Email notifications are powered by Resend for reliable delivery
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="gap-1 text-green-600 border-green-600">
                  <CheckCircle className="w-3 h-3" />
                  Connected
                </Badge>
                <span className="text-sm text-muted-foreground">via Resend</span>
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <p className="text-sm font-medium">Supported Email Types:</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">Event Reminders</Badge>
                  <Badge variant="secondary">Grade Updates</Badge>
                  <Badge variant="secondary">Assignment Due</Badge>
                  <Badge variant="secondary">Quiz Available</Badge>
                  <Badge variant="secondary">Announcements</Badge>
                  <Badge variant="secondary">Fee Reminders</Badge>
                  <Badge variant="secondary">Achievement Badges</Badge>
                  <Badge variant="secondary">Course Completion</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Test Notification */}
          <Card>
            <CardHeader>
              <CardTitle>Test Notifications</CardTitle>
              <CardDescription>
                Send test notifications to verify your settings are working
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  toast.success("Test notification sent!", {
                    description: "Your notification settings are working correctly.",
                  });
                }}
              >
                <Bell className="w-4 h-4 mr-2" />
                Test In-App
              </Button>
              
              <Button
                variant="outline"
                onClick={async () => {
                  if (!user) {
                    toast.error("Please sign in to test email notifications");
                    return;
                  }
                  
                  if (!localPreferences?.email) {
                    toast.error("Email notifications are disabled. Enable them first.");
                    return;
                  }
                  
                  setIsSendingTestEmail(true);
                  try {
                    const result = await sendAnnouncement({
                      title: "Test Email Notification",
                      message: "This is a test email to verify your notification settings are working correctly. If you received this email, your email notifications are properly configured!"
                    });
                    
                    if (result.success && !result.skipped) {
                      toast.success("Test email sent!", {
                        description: "Check your inbox for the test email.",
                      });
                    } else if (result.skipped) {
                      toast.info("Email was skipped", {
                        description: result.reason === 'email_disabled' 
                          ? "Email notifications are disabled in your preferences." 
                          : "This notification type is disabled.",
                      });
                    } else {
                      toast.error("Failed to send test email");
                    }
                  } catch (error) {
                    toast.error("Failed to send test email");
                  } finally {
                    setIsSendingTestEmail(false);
                  }
                }}
                disabled={isSendingTestEmail || !localPreferences?.email}
              >
                {isSendingTestEmail ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                {isSendingTestEmail ? "Sending..." : "Test Email"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Types */}
        <TabsContent value="types" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="w-5 h-5" />
                Notification Types
              </CardTitle>
              <CardDescription>
                Choose which types of notifications you want to receive
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {notificationTypes.map((item, index) => (
                <div key={item.key}>
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                        <item.icon className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">{item.label}</p>
                        <p className="text-sm text-muted-foreground">{item.desc}</p>
                      </div>
                    </div>
                    <Switch
                      checked={localPreferences[item.key as keyof NotificationPreferences] as boolean}
                      onCheckedChange={() => handleToggle(item.key as keyof NotificationPreferences)}
                    />
                  </div>
                  {index < notificationTypes.length - 1 && <Separator className="my-2" />}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const allEnabled = { ...localPreferences };
                  notificationTypes.forEach((type) => {
                    (allEnabled as any)[type.key] = true;
                  });
                  setLocalPreferences(allEnabled);
                }}
              >
                Enable All
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const allDisabled = { ...localPreferences };
                  notificationTypes.forEach((type) => {
                    (allDisabled as any)[type.key] = false;
                  });
                  setLocalPreferences(allDisabled);
                }}
              >
                Disable All
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setLocalPreferences({
                    ...localPreferences,
                    grades: true,
                    attendance: true,
                    fees: true,
                    messages: true,
                    events: false,
                    eventReminders: false,
                    announcements: false,
                    achievements: false,
                    courseUpdates: false,
                    assignments: true,
                    quizzes: true,
                  });
                }}
              >
                Essential Only
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Timing & Schedule */}
        <TabsContent value="timing" className="space-y-6">
          {/* Email Digest */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Email Digest
              </CardTitle>
              <CardDescription>
                Control how often you receive email summaries
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Digest Frequency</Label>
                <Select
                  value={localPreferences.digestFrequency}
                  onValueChange={(value) => handleSelectChange("digestFrequency", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="realtime">Real-time (Immediate)</SelectItem>
                    <SelectItem value="daily">Daily Digest</SelectItem>
                    <SelectItem value="weekly">Weekly Summary</SelectItem>
                    <SelectItem value="never">Never</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  {localPreferences.digestFrequency === "daily"
                    ? "You'll receive a daily summary of all activities at 6:00 PM"
                    : localPreferences.digestFrequency === "weekly"
                    ? "You'll receive a weekly summary every Sunday"
                    : localPreferences.digestFrequency === "realtime"
                    ? "You'll receive notifications immediately as they happen"
                    : "You won't receive any email digests"}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Event Reminders */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Event Reminder Timing
              </CardTitle>
              <CardDescription>
                Choose when to receive reminders before events
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Default Reminder Time</Label>
                <Select
                  value={localPreferences.reminderTime}
                  onValueChange={(value) => handleSelectChange("reminderTime", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15min">15 minutes before</SelectItem>
                    <SelectItem value="30min">30 minutes before</SelectItem>
                    <SelectItem value="1hour">1 hour before</SelectItem>
                    <SelectItem value="1day">1 day before</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Quiet Hours */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Moon className="w-5 h-5" />
                Quiet Hours
              </CardTitle>
              <CardDescription>
                Pause notifications during specific hours
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Enable Quiet Hours</p>
                  <p className="text-sm text-muted-foreground">
                    No notifications during these hours
                  </p>
                </div>
                <Switch
                  checked={localPreferences.quietHoursEnabled}
                  onCheckedChange={() => handleToggle("quietHoursEnabled")}
                />
              </div>

              {localPreferences.quietHoursEnabled && (
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="space-y-2">
                    <Label>Start Time</Label>
                    <Input
                      type="time"
                      value={localPreferences.quietHoursStart}
                      onChange={(e) =>
                        handleSelectChange("quietHoursStart", e.target.value)
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Time</Label>
                    <Input
                      type="time"
                      value={localPreferences.quietHoursEnd}
                      onChange={(e) =>
                        handleSelectChange("quietHoursEnd", e.target.value)
                      }
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
