import { useState } from "react";
import {
  Calendar,
  Clock,
  Fingerprint,
  QrCode,
  Camera,
  Download,
  Filter,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const attendanceData = [
  { time: "08:15 AM", name: "Sarah Johnson", method: "Fingerprint", status: "Present", grade: "10A" },
  { time: "08:17 AM", name: "Michael Chen", method: "QR Code", status: "Present", grade: "11B" },
  { time: "08:22 AM", name: "Emma Williams", method: "Face ID", status: "Late", grade: "9A" },
  { time: "08:30 AM", name: "James Rodriguez", method: "Fingerprint", status: "Present", grade: "12A" },
  { time: "08:45 AM", name: "Olivia Brown", method: "Manual", status: "Late", grade: "10C" },
  { time: "-", name: "David Kim", method: "-", status: "Absent", grade: "11A" },
];

const methodIcons = {
  Fingerprint: Fingerprint,
  "QR Code": QrCode,
  "Face ID": Camera,
  Manual: Users,
};

export default function Attendance() {
  const [selectedDate] = useState(new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Attendance Tracking</h1>
          <p className="text-muted-foreground mt-1">{selectedDate}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
          <Button className="gap-2" variant="gradient">
            <QrCode className="w-4 h-4" />
            Quick Scan
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card rounded-xl p-5 shadow-sm border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Present</p>
              <p className="text-2xl font-bold">2,425</p>
            </div>
          </div>
          <Progress value={85} className="mt-3 h-1.5" />
        </div>
        
        <div className="bg-card rounded-xl p-5 shadow-sm border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-warning" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Late</p>
              <p className="text-2xl font-bold">156</p>
            </div>
          </div>
          <Progress value={5} className="mt-3 h-1.5 [&>div]:bg-warning" />
        </div>
        
        <div className="bg-card rounded-xl p-5 shadow-sm border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
              <XCircle className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Absent</p>
              <p className="text-2xl font-bold">266</p>
            </div>
          </div>
          <Progress value={10} className="mt-3 h-1.5 [&>div]:bg-destructive" />
        </div>
        
        <div className="bg-card rounded-xl p-5 shadow-sm border border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Overall Rate</p>
              <p className="text-2xl font-bold">92.4%</p>
            </div>
          </div>
          <Progress value={92.4} className="mt-3 h-1.5 [&>div]:bg-accent" />
        </div>
      </div>

      {/* Main content */}
      <Tabs defaultValue="live" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="live">Live Feed</TabsTrigger>
            <TabsTrigger value="class">By Class</TabsTrigger>
            <TabsTrigger value="devices">Devices</TabsTrigger>
          </TabsList>
          
          <div className="flex gap-2">
            <Select defaultValue="all">
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Grade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Grades</SelectItem>
                <SelectItem value="9">9th Grade</SelectItem>
                <SelectItem value="10">10th Grade</SelectItem>
                <SelectItem value="11">11th Grade</SelectItem>
                <SelectItem value="12">12th Grade</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon">
              <Filter className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <TabsContent value="live" className="mt-4">
          <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
            <div className="p-4 border-b border-border flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-sm font-medium">Live Attendance Feed</span>
              <span className="text-xs text-muted-foreground ml-2">Auto-refreshes every 10s</span>
            </div>
            
            <div className="divide-y divide-border">
              {attendanceData.map((record, index) => {
                const MethodIcon = methodIcons[record.method as keyof typeof methodIcons] || Users;
                
                return (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        <Clock className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">{record.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {record.grade} • {record.time}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MethodIcon className="w-4 h-4" />
                        {record.method}
                      </div>
                      <Badge
                        className={
                          record.status === "Present"
                            ? "bg-success/10 text-success border-success/20"
                            : record.status === "Late"
                            ? "bg-warning/10 text-warning border-warning/20"
                            : "bg-destructive/10 text-destructive border-destructive/20"
                        }
                      >
                        {record.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="class">
          <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
            <p className="text-muted-foreground text-center py-8">
              Class-wise attendance view coming soon...
            </p>
          </div>
        </TabsContent>

        <TabsContent value="devices">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: "Main Entrance - Fingerprint", status: "Online", scans: 1245, type: "fingerprint" },
              { name: "Gate A - QR Scanner", status: "Online", scans: 890, type: "qr" },
              { name: "Building B - Face Recognition", status: "Online", scans: 567, type: "camera" },
              { name: "Library - Card Reader", status: "Offline", scans: 0, type: "card" },
              { name: "Lab Block - Fingerprint", status: "Online", scans: 234, type: "fingerprint" },
              { name: "Sports Complex - QR", status: "Maintenance", scans: 0, type: "qr" },
            ].map((device, index) => (
              <div
                key={index}
                className="bg-card rounded-xl p-5 shadow-sm border border-border hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                    {device.type === "fingerprint" ? (
                      <Fingerprint className="w-6 h-6 text-accent" />
                    ) : device.type === "qr" ? (
                      <QrCode className="w-6 h-6 text-accent" />
                    ) : (
                      <Camera className="w-6 h-6 text-accent" />
                    )}
                  </div>
                  <Badge
                    className={
                      device.status === "Online"
                        ? "bg-success/10 text-success border-success/20"
                        : device.status === "Offline"
                        ? "bg-destructive/10 text-destructive border-destructive/20"
                        : "bg-warning/10 text-warning border-warning/20"
                    }
                  >
                    {device.status}
                  </Badge>
                </div>
                <h3 className="font-medium mb-1">{device.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {device.scans.toLocaleString()} scans today
                </p>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
