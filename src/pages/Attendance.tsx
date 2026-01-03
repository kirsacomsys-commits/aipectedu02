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
import { QRCodeCheckIn } from "@/components/attendance/QRCodeCheckIn";
import { BiometricCheckIn } from "@/components/attendance/BiometricCheckIn";
import { RealTimeAttendanceDashboard } from "@/components/attendance/RealTimeAttendanceDashboard";
import { useAuth } from "@/contexts/AuthContext";

const methodIcons = {
  Fingerprint: Fingerprint,
  "QR Code": QrCode,
  "Face ID": Camera,
  Manual: Users,
};

export default function Attendance() {
  const { userRole } = useAuth();
  const [selectedDate] = useState(new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }));

  const isStudent = userRole === 'student';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Attendance Tracking</h1>
          <p className="text-muted-foreground mt-1">{selectedDate}</p>
        </div>
        {!isStudent && (
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2">
              <Download className="w-4 h-4" />
              Export
            </Button>
          </div>
        )}
      </div>

      <Tabs defaultValue={isStudent ? "check-in" : "dashboard"} className="space-y-4">
        <TabsList className="bg-muted/50">
          {isStudent && <TabsTrigger value="check-in">Check In</TabsTrigger>}
          <TabsTrigger value="dashboard">
            {isStudent ? 'My Attendance' : 'Live Dashboard'}
          </TabsTrigger>
          {!isStudent && <TabsTrigger value="devices">Devices</TabsTrigger>}
        </TabsList>

        {/* Student Check-in Tab */}
        {isStudent && (
          <TabsContent value="check-in" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
              <QRCodeCheckIn />
              <BiometricCheckIn />
            </div>
          </TabsContent>
        )}

        {/* Dashboard Tab */}
        <TabsContent value="dashboard" className="mt-4">
          <RealTimeAttendanceDashboard />
        </TabsContent>

        {/* Devices Tab (Teachers/Admins only) */}
        {!isStudent && (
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
        )}
      </Tabs>
    </div>
  );
}
