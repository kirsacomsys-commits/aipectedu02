import { useState, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import { format, subDays, startOfDay, endOfDay } from "date-fns";

interface DayData {
  day: string;
  present: number;
  absent: number;
  date: string;
}

export function AttendanceChart() {
  const [data, setData] = useState<DayData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWeeklyAttendance();

    // Real-time subscription
    const channel = supabase
      .channel('attendance-chart')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'attendance_records' },
        () => fetchWeeklyAttendance()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchWeeklyAttendance = async () => {
    try {
      const today = new Date();
      const days: DayData[] = [];

      // Get last 7 days of attendance
      for (let i = 6; i >= 0; i--) {
        const date = subDays(today, i);
        const dayStart = startOfDay(date).toISOString();
        const dayEnd = endOfDay(date).toISOString();

        const { data: records } = await supabase
          .from('attendance_records')
          .select('status')
          .gte('created_at', dayStart)
          .lte('created_at', dayEnd);

        const total = records?.length || 0;
        const presentCount = records?.filter(r => r.status === 'present' || r.status === 'late').length || 0;
        const absentCount = records?.filter(r => r.status === 'absent').length || 0;

        days.push({
          day: format(date, 'EEE'),
          present: total > 0 ? Math.round((presentCount / total) * 100) : 0,
          absent: total > 0 ? Math.round((absentCount / total) * 100) : 0,
          date: format(date, 'MMM d')
        });
      }

      setData(days);
    } catch (error) {
      console.error('Error fetching attendance data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-card rounded-xl p-6 shadow-md">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold text-lg">Weekly Attendance</h3>
            <p className="text-sm text-muted-foreground">Overview of this week's attendance</p>
          </div>
        </div>
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl p-6 shadow-md">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-semibold text-lg">Weekly Attendance</h3>
          <p className="text-sm text-muted-foreground">Overview of this week's attendance</p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-accent" />
            <span className="text-muted-foreground">Present</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-destructive/60" />
            <span className="text-muted-foreground">Absent</span>
          </div>
        </div>
      </div>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="presentGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(174 62% 47%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(174 62% 47%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" vertical={false} />
            <XAxis 
              dataKey="day" 
              axisLine={false} 
              tickLine={false}
              tick={{ fill: 'hsl(220 9% 46%)', fontSize: 12 }}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false}
              tick={{ fill: 'hsl(220 9% 46%)', fontSize: 12 }}
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(0 0% 100%)',
                border: '1px solid hsl(220 13% 91%)',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
              }}
              formatter={(value: number, name: string) => [`${value}%`, name === 'present' ? 'Present' : 'Absent']}
              labelFormatter={(label, payload) => payload?.[0]?.payload?.date || label}
            />
            <Area
              type="monotone"
              dataKey="present"
              stroke="hsl(174 62% 47%)"
              strokeWidth={2}
              fill="url(#presentGradient)"
              name="present"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
