import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, ArrowRight } from "lucide-react";

const students = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah.j@school.edu",
    grade: "10th Grade",
    status: "Present",
    avatar: "SJ",
  },
  {
    id: 2,
    name: "Michael Chen",
    email: "m.chen@school.edu",
    grade: "11th Grade",
    status: "Present",
    avatar: "MC",
  },
  {
    id: 3,
    name: "Emma Williams",
    email: "emma.w@school.edu",
    grade: "9th Grade",
    status: "Absent",
    avatar: "EW",
  },
  {
    id: 4,
    name: "James Rodriguez",
    email: "james.r@school.edu",
    grade: "12th Grade",
    status: "Present",
    avatar: "JR",
  },
  {
    id: 5,
    name: "Olivia Brown",
    email: "olivia.b@school.edu",
    grade: "10th Grade",
    status: "Late",
    avatar: "OB",
  },
];

export function RecentStudents() {
  return (
    <div className="bg-card rounded-xl shadow-md">
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div>
          <h3 className="font-semibold text-lg">Recent Students</h3>
          <p className="text-sm text-muted-foreground">Today's attendance overview</p>
        </div>
        <Button variant="ghost" size="sm" className="gap-1">
          View All <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
      
      <div className="divide-y divide-border">
        {students.map((student) => (
          <div
            key={student.id}
            className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${student.name}`} />
                <AvatarFallback className="bg-accent/10 text-accent font-medium">
                  {student.avatar}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-sm">{student.name}</p>
                <p className="text-xs text-muted-foreground">{student.grade}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Badge
                variant={
                  student.status === "Present"
                    ? "default"
                    : student.status === "Absent"
                    ? "destructive"
                    : "secondary"
                }
                className={
                  student.status === "Present"
                    ? "bg-success/10 text-success border-success/20"
                    : student.status === "Late"
                    ? "bg-warning/10 text-warning border-warning/20"
                    : ""
                }
              >
                {student.status}
              </Badge>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
