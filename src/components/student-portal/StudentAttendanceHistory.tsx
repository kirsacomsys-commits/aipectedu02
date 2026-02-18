import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CalendarCheck, CalendarX, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { format, startOfMonth, endOfMonth } from "date-fns";

interface AttendanceRecord {
  id: string;
  check_in_time: string;
  check_out_time: string | null;
  status: string;
  check_in_method: string;
  notes: string | null;
}

export function StudentAttendanceHistory() {
  const { user } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase
        .from("attendance_records")
        .select("id, check_in_time, check_out_time, status, check_in_method, notes")
        .eq("student_id", user.id)
        .order("check_in_time", { ascending: false })
        .limit(100);
      setRecords(data || []);
      setLoading(false);
    };
    fetch();
  }, [user]);

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const thisMonthRecords = records.filter((r) => {
    const d = new Date(r.check_in_time);
    return d >= monthStart && d <= monthEnd;
  });
  const presentCount = thisMonthRecords.filter((r) => r.status === "present").length;
  const absentCount = thisMonthRecords.filter((r) => r.status === "absent").length;
  const lateCount = thisMonthRecords.filter((r) => r.status === "late").length;

  const statusColor = (status: string) => {
    switch (status) {
      case "present": return "bg-success/10 text-success border-0";
      case "absent": return "bg-destructive/10 text-destructive border-0";
      case "late": return "bg-warning/10 text-warning border-0";
      default: return "";
    }
  };

  if (loading) return <Skeleton className="h-64 rounded-xl" />;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <CalendarCheck className="h-8 w-8 mx-auto text-success mb-2" />
            <p className="text-2xl font-bold">{presentCount}</p>
            <p className="text-sm text-muted-foreground">Present (this month)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <CalendarX className="h-8 w-8 mx-auto text-destructive mb-2" />
            <p className="text-2xl font-bold">{absentCount}</p>
            <p className="text-sm text-muted-foreground">Absent (this month)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <Calendar className="h-8 w-8 mx-auto text-warning mb-2" />
            <p className="text-2xl font-bold">{lateCount}</p>
            <p className="text-sm text-muted-foreground">Late (this month)</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Attendance Records</CardTitle>
        </CardHeader>
        <CardContent>
          {records.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No attendance records found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Check In</TableHead>
                  <TableHead>Check Out</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{format(new Date(r.check_in_time), "MMM d, yyyy")}</TableCell>
                    <TableCell>{format(new Date(r.check_in_time), "hh:mm a")}</TableCell>
                    <TableCell>{r.check_out_time ? format(new Date(r.check_out_time), "hh:mm a") : "—"}</TableCell>
                    <TableCell className="capitalize">{r.check_in_method}</TableCell>
                    <TableCell>
                      <Badge className={statusColor(r.status)}>{r.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
