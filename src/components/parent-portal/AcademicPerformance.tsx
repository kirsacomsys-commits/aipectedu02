import { useState } from "react";
import {
  BookOpen,
  TrendingUp,
  TrendingDown,
  Award,
  MessageSquare,
  BarChart3,
  Target,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from "recharts";

const subjectPerformance = [
  { subject: "Mathematics", grade: "A", percentage: 92, trend: "up", teacher: "Mr. Smith", comment: "Excellent problem-solving skills. Shows great aptitude for calculus." },
  { subject: "Science", grade: "A-", percentage: 88, trend: "up", teacher: "Ms. Johnson", comment: "Very curious and engaged in lab work. Could improve on theoretical concepts." },
  { subject: "English", grade: "B+", percentage: 85, trend: "stable", teacher: "Mrs. Davis", comment: "Good writing skills. Reading comprehension needs more focus." },
  { subject: "History", grade: "A", percentage: 94, trend: "up", teacher: "Mr. Wilson", comment: "Outstanding historical analysis. Active participant in discussions." },
  { subject: "Art", grade: "A+", percentage: 98, trend: "up", teacher: "Ms. Brown", comment: "Exceptional creativity and technique. Natural artistic talent." },
  { subject: "Physical Education", grade: "A", percentage: 95, trend: "stable", teacher: "Mr. Roberts", comment: "Excellent teamwork and sportsmanship." },
];

const progressData = [
  { month: "Aug", Mathematics: 78, Science: 80, English: 75, average: 78 },
  { month: "Sep", Mathematics: 82, Science: 83, English: 78, average: 81 },
  { month: "Oct", Mathematics: 85, Science: 85, English: 80, average: 83 },
  { month: "Nov", Mathematics: 88, Science: 86, English: 83, average: 86 },
  { month: "Dec", Mathematics: 92, Science: 88, English: 85, average: 88 },
];

const comparativeData = [
  { subject: "Mathematics", student: 92, classAvg: 78, topPerformer: 96 },
  { subject: "Science", student: 88, classAvg: 75, topPerformer: 94 },
  { subject: "English", student: 85, classAvg: 80, topPerformer: 95 },
  { subject: "History", student: 94, classAvg: 72, topPerformer: 96 },
  { subject: "Art", student: 98, classAvg: 82, topPerformer: 98 },
];

const learningOutcomes = [
  { category: "Critical Thinking", score: 90, status: "achieved" },
  { category: "Problem Solving", score: 88, status: "achieved" },
  { category: "Communication", score: 82, status: "in_progress" },
  { category: "Collaboration", score: 95, status: "achieved" },
  { category: "Creativity", score: 92, status: "achieved" },
  { category: "Digital Literacy", score: 78, status: "in_progress" },
];

const courseCompletion = [
  { course: "Advanced Mathematics", progress: 85, status: "on_track" },
  { course: "Biology Lab", progress: 72, status: "on_track" },
  { course: "Creative Writing", progress: 90, status: "ahead" },
  { course: "World History", progress: 65, status: "on_track" },
  { course: "Digital Art", progress: 95, status: "ahead" },
];

const chartConfig = {
  Mathematics: { label: "Mathematics", color: "hsl(var(--chart-1))" },
  Science: { label: "Science", color: "hsl(var(--chart-2))" },
  English: { label: "English", color: "hsl(var(--chart-3))" },
  average: { label: "Average", color: "hsl(var(--accent))" },
  student: { label: "Student", color: "hsl(var(--accent))" },
  classAvg: { label: "Class Avg", color: "hsl(var(--muted-foreground))" },
};

export default function AcademicPerformance() {
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);

  const overallAverage = Math.round(
    subjectPerformance.reduce((acc, curr) => acc + curr.percentage, 0) / subjectPerformance.length
  );

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <Award className="w-6 h-6 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">{overallAverage}%</p>
                <p className="text-sm text-muted-foreground">Overall Average</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">5th</p>
                <p className="text-sm text-muted-foreground">Class Rank</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-info/10 flex items-center justify-center">
                <Target className="w-6 h-6 text-info" />
              </div>
              <div>
                <p className="text-2xl font-bold">4/6</p>
                <p className="text-sm text-muted-foreground">Goals Met</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">+8%</p>
                <p className="text-sm text-muted-foreground">Improvement</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="grades" className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="grades">Grade Reports</TabsTrigger>
          <TabsTrigger value="progress">Progress Charts</TabsTrigger>
          <TabsTrigger value="comparative">Comparative</TabsTrigger>
          <TabsTrigger value="outcomes">Learning Outcomes</TabsTrigger>
        </TabsList>

        <TabsContent value="grades" className="space-y-6">
          {/* Subject-wise Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Subject-wise Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {subjectPerformance.map((subject) => (
                <div
                  key={subject.subject}
                  className={`p-4 rounded-lg border transition-all cursor-pointer ${
                    selectedSubject === subject.subject
                      ? "border-accent bg-accent/5"
                      : "border-border hover:border-accent/50"
                  }`}
                  onClick={() =>
                    setSelectedSubject(
                      selectedSubject === subject.subject ? null : subject.subject
                    )
                  }
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center font-bold text-accent text-lg">
                        {subject.grade}
                      </div>
                      <div>
                        <h4 className="font-semibold">{subject.subject}</h4>
                        <p className="text-sm text-muted-foreground">
                          {subject.teacher}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        {subject.trend === "up" ? (
                          <TrendingUp className="w-4 h-4 text-success" />
                        ) : subject.trend === "down" ? (
                          <TrendingDown className="w-4 h-4 text-destructive" />
                        ) : (
                          <span className="w-4 h-4 text-muted-foreground">—</span>
                        )}
                      </div>
                      <span className="font-bold text-lg">{subject.percentage}%</span>
                    </div>
                  </div>
                  <Progress value={subject.percentage} className="h-2" />
                  
                  {selectedSubject === subject.subject && (
                    <div className="mt-4 pt-4 border-t border-border animate-fade-in">
                      <div className="flex items-start gap-2">
                        <MessageSquare className="w-4 h-4 text-muted-foreground mt-1" />
                        <div>
                          <p className="text-sm font-medium">Teacher's Comment:</p>
                          <p className="text-sm text-muted-foreground">
                            {subject.comment}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Course Completion Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                Course Completion Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {courseCompletion.map((course) => (
                <div key={course.course} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{course.course}</span>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={
                          course.status === "ahead"
                            ? "border-success text-success"
                            : course.status === "behind"
                            ? "border-warning text-warning"
                            : "border-info text-info"
                        }
                      >
                        {course.status === "ahead"
                          ? "Ahead"
                          : course.status === "behind"
                          ? "Behind"
                          : "On Track"}
                      </Badge>
                      <span className="font-bold">{course.progress}%</span>
                    </div>
                  </div>
                  <Progress value={course.progress} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          {/* Progress Charts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Performance Trend Over Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[350px]">
                <LineChart data={progressData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-muted-foreground" />
                  <YAxis domain={[60, 100]} className="text-muted-foreground" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="Mathematics"
                    stroke="hsl(var(--chart-1))"
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--chart-1))" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="Science"
                    stroke="hsl(var(--chart-2))"
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--chart-2))" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="English"
                    stroke="hsl(var(--chart-3))"
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--chart-3))" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="average"
                    stroke="hsl(var(--accent))"
                    strokeWidth={3}
                    strokeDasharray="5 5"
                    dot={{ fill: "hsl(var(--accent))" }}
                  />
                </LineChart>
              </ChartContainer>
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-1))]" />
                  <span className="text-sm">Mathematics</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-2))]" />
                  <span className="text-sm">Science</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-3))]" />
                  <span className="text-sm">English</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-accent" />
                  <span className="text-sm">Average</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparative" className="space-y-6">
          {/* Comparative Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Comparative Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[350px]">
                <BarChart data={comparativeData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" domain={[0, 100]} />
                  <YAxis dataKey="subject" type="category" width={100} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="student" fill="hsl(var(--accent))" radius={4} name="Student" />
                  <Bar dataKey="classAvg" fill="hsl(var(--muted-foreground))" radius={4} name="Class Avg" />
                </BarChart>
              </ChartContainer>
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-accent" />
                  <span className="text-sm">Your Child</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-muted-foreground" />
                  <span className="text-sm">Class Average</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="outcomes" className="space-y-6">
          {/* Learning Outcomes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Learning Outcomes Tracking
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {learningOutcomes.map((outcome) => (
                  <div
                    key={outcome.category}
                    className="p-4 rounded-lg border border-border"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-medium">{outcome.category}</span>
                      <Badge
                        variant="outline"
                        className={
                          outcome.status === "achieved"
                            ? "border-success text-success"
                            : "border-warning text-warning"
                        }
                      >
                        {outcome.status === "achieved" ? "Achieved" : "In Progress"}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{outcome.score}%</span>
                      </div>
                      <Progress value={outcome.score} className="h-2" />
                    </div>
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
