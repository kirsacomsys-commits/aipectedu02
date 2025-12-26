import { useState } from "react";
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  FileText,
  Send,
  BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import { toast } from "sonner";

const dailyRecords = [
  { date: "Dec 20", day: "Friday", status: "present", checkIn: "8:15 AM", checkOut: "3:30 PM" },
  { date: "Dec 19", day: "Thursday", status: "present", checkIn: "8:10 AM", checkOut: "3:35 PM" },
  { date: "Dec 18", day: "Wednesday", status: "late", checkIn: "8:45 AM", checkOut: "3:30 PM" },
  { date: "Dec 17", day: "Tuesday", status: "present", checkIn: "8:05 AM", checkOut: "3:30 PM" },
  { date: "Dec 16", day: "Monday", status: "absent", checkIn: "-", checkOut: "-", reason: "Sick" },
  { date: "Dec 13", day: "Friday", status: "present", checkIn: "8:12 AM", checkOut: "3:28 PM" },
  { date: "Dec 12", day: "Thursday", status: "present", checkIn: "8:08 AM", checkOut: "3:32 PM" },
];

const monthlyData = [
  { month: "Aug", present: 20, absent: 2, late: 1 },
  { month: "Sep", present: 18, absent: 1, late: 2 },
  { month: "Oct", present: 21, absent: 1, late: 1 },
  { month: "Nov", present: 19, absent: 2, late: 1 },
  { month: "Dec", present: 14, absent: 1, late: 1 },
];

const attendanceSummary = {
  present: 92,
  absent: 7,
  late: 6,
  total: 105,
};

const comparativeData = [
  { name: "Your Child", value: 95 },
  { name: "Class Average", value: 88 },
  { name: "School Average", value: 91 },
];

const leaveRequests = [
  { id: 1, date: "Dec 16, 2024", type: "Sick Leave", status: "approved", reason: "Fever and cold" },
  { id: 2, date: "Nov 25-26, 2024", type: "Family Event", status: "approved", reason: "Wedding in family" },
  { id: 3, date: "Oct 15, 2024", type: "Medical", status: "approved", reason: "Doctor's appointment" },
];

const chartConfig = {
  present: { label: "Present", color: "hsl(var(--success))" },
  absent: { label: "Absent", color: "hsl(var(--destructive))" },
  late: { label: "Late", color: "hsl(var(--warning))" },
};

const COLORS = ["hsl(var(--accent))", "hsl(var(--muted-foreground))", "hsl(var(--chart-3))"];

export default function AttendanceTracking() {
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    startDate: "",
    endDate: "",
    type: "",
    reason: "",
  });

  const attendancePercentage = Math.round(
    (attendanceSummary.present / attendanceSummary.total) * 100
  );

  const handleLeaveSubmit = () => {
    toast.success("Leave request submitted successfully!");
    setLeaveDialogOpen(false);
    setLeaveForm({ startDate: "", endDate: "", type: "", reason: "" });
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{attendancePercentage}%</p>
                <p className="text-sm text-muted-foreground">Attendance</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">{attendanceSummary.present}</p>
                <p className="text-sm text-muted-foreground">Days Present</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{attendanceSummary.absent}</p>
                <p className="text-sm text-muted-foreground">Days Absent</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <Clock className="w-6 h-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{attendanceSummary.late}</p>
                <p className="text-sm text-muted-foreground">Late Arrivals</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="daily" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="daily">Daily Records</TabsTrigger>
            <TabsTrigger value="charts">Charts</TabsTrigger>
            <TabsTrigger value="comparative">Comparative</TabsTrigger>
            <TabsTrigger value="leave">Leave Requests</TabsTrigger>
          </TabsList>
          
          <Dialog open={leaveDialogOpen} onOpenChange={setLeaveDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Send className="w-4 h-4" />
                Request Leave
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Submit Leave Request</DialogTitle>
                <DialogDescription>
                  Fill in the details for your child's leave request.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Date</Label>
                    <Input
                      type="date"
                      value={leaveForm.startDate}
                      onChange={(e) =>
                        setLeaveForm({ ...leaveForm, startDate: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Date</Label>
                    <Input
                      type="date"
                      value={leaveForm.endDate}
                      onChange={(e) =>
                        setLeaveForm({ ...leaveForm, endDate: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Leave Type</Label>
                  <Select
                    value={leaveForm.type}
                    onValueChange={(value) =>
                      setLeaveForm({ ...leaveForm, type: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sick">Sick Leave</SelectItem>
                      <SelectItem value="medical">Medical Appointment</SelectItem>
                      <SelectItem value="family">Family Event</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Reason</Label>
                  <Textarea
                    placeholder="Please provide the reason for leave..."
                    value={leaveForm.reason}
                    onChange={(e) =>
                      setLeaveForm({ ...leaveForm, reason: e.target.value })
                    }
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setLeaveDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleLeaveSubmit}>Submit Request</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <TabsContent value="daily" className="space-y-6">
          {/* Daily Records */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Daily Attendance Records
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dailyRecords.map((record, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-center min-w-[60px]">
                        <p className="font-bold">{record.date.split(" ")[1]}</p>
                        <p className="text-xs text-muted-foreground">{record.date.split(" ")[0]}</p>
                      </div>
                      <div>
                        <p className="font-medium">{record.day}</p>
                        {record.reason && (
                          <p className="text-sm text-muted-foreground">
                            Reason: {record.reason}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right text-sm">
                        <p className="text-muted-foreground">
                          In: <span className="font-medium text-foreground">{record.checkIn}</span>
                        </p>
                        <p className="text-muted-foreground">
                          Out: <span className="font-medium text-foreground">{record.checkOut}</span>
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          record.status === "present"
                            ? "border-success text-success"
                            : record.status === "late"
                            ? "border-warning text-warning"
                            : "border-destructive text-destructive"
                        }
                      >
                        {record.status === "present" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                        {record.status === "late" && <Clock className="w-3 h-3 mr-1" />}
                        {record.status === "absent" && <XCircle className="w-3 h-3 mr-1" />}
                        {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="charts" className="space-y-6">
          {/* Monthly Attendance Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Monthly Attendance Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="present" stackId="a" fill="hsl(var(--success))" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="late" stackId="a" fill="hsl(var(--warning))" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="absent" stackId="a" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-success" />
                  <span className="text-sm">Present</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-warning" />
                  <span className="text-sm">Late</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-destructive" />
                  <span className="text-sm">Absent</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attendance Percentage */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Attendance Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Present</span>
                    <span className="text-success font-bold">
                      {Math.round((attendanceSummary.present / attendanceSummary.total) * 100)}%
                    </span>
                  </div>
                  <Progress value={(attendanceSummary.present / attendanceSummary.total) * 100} className="h-3 bg-success/20" />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Late</span>
                    <span className="text-warning font-bold">
                      {Math.round((attendanceSummary.late / attendanceSummary.total) * 100)}%
                    </span>
                  </div>
                  <Progress value={(attendanceSummary.late / attendanceSummary.total) * 100} className="h-3 bg-warning/20" />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Absent</span>
                    <span className="text-destructive font-bold">
                      {Math.round((attendanceSummary.absent / attendanceSummary.total) * 100)}%
                    </span>
                  </div>
                  <Progress value={(attendanceSummary.absent / attendanceSummary.total) * 100} className="h-3 bg-destructive/20" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparative" className="space-y-6">
          {/* Comparative Data */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Comparative Attendance Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                <ChartContainer config={chartConfig} className="h-[250px] w-[250px]">
                  <PieChart>
                    <Pie
                      data={comparativeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {comparativeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ChartContainer>
                <div className="space-y-4">
                  {comparativeData.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: COLORS[index] }}
                      />
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-2xl font-bold">{item.value}%</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leave" className="space-y-6">
          {/* Leave Requests History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Leave Request History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {leaveRequests.map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-border"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        <FileText className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">{request.type}</p>
                        <p className="text-sm text-muted-foreground">{request.date}</p>
                        <p className="text-sm text-muted-foreground">{request.reason}</p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        request.status === "approved"
                          ? "border-success text-success"
                          : request.status === "pending"
                          ? "border-warning text-warning"
                          : "border-destructive text-destructive"
                      }
                    >
                      {request.status === "approved" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                      {request.status === "pending" && <Clock className="w-3 h-3 mr-1" />}
                      {request.status === "rejected" && <XCircle className="w-3 h-3 mr-1" />}
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
