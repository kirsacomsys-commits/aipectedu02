import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, ArrowRight, Loader2, Users } from "lucide-react";
import { useStudents } from "@/hooks/useStudents";
import { Link } from "react-router-dom";

export function RecentStudents() {
  const { students, loading } = useStudents();
  
  // Get the 5 most recent students
  const recentStudents = students.slice(0, 5);

  if (loading) {
    return (
      <div className="bg-card rounded-xl shadow-md">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h3 className="font-semibold text-lg">Recent Students</h3>
            <p className="text-sm text-muted-foreground">Student overview</p>
          </div>
        </div>
        <div className="p-8 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl shadow-md">
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div>
          <h3 className="font-semibold text-lg">Recent Students</h3>
          <p className="text-sm text-muted-foreground">Student overview</p>
        </div>
        <Button variant="ghost" size="sm" className="gap-1" asChild>
          <Link to="/students">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </Button>
      </div>
      
      {recentStudents.length === 0 ? (
        <div className="p-8 text-center text-muted-foreground">
          <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No students found</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {recentStudents.map((student) => (
            <div
              key={student.id}
              className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={student.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${student.full_name}`} />
                  <AvatarFallback className="bg-accent/10 text-accent font-medium">
                    {student.full_name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-sm">{student.full_name}</p>
                  <p className="text-xs text-muted-foreground">{student.email || 'No email'}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Badge
                  variant={student.status === "active" ? "default" : "secondary"}
                  className={
                    student.status === "active"
                      ? "bg-success/10 text-success border-success/20"
                      : ""
                  }
                >
                  {student.status}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {student.attendance_rate || 0}% attendance
                </span>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
