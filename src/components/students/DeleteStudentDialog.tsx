import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Student } from "@/hooks/useStudents";

interface DeleteStudentDialogProps {
  student: Student | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function DeleteStudentDialog({ student, open, onOpenChange, onSuccess }: DeleteStudentDialogProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!student) return;

    setLoading(true);
    try {
      // Delete related records in order (respecting foreign key constraints)
      // 1. Delete attendance records
      await supabase
        .from("attendance_records")
        .delete()
        .eq("student_id", student.id);

      // 2. Delete course enrollments
      await supabase
        .from("course_enrollments")
        .delete()
        .eq("user_id", student.id);

      // 3. Delete lesson progress
      await supabase
        .from("lesson_progress")
        .delete()
        .eq("user_id", student.id);

      // 4. Delete quiz attempts
      await supabase
        .from("quiz_attempts")
        .delete()
        .eq("user_id", student.id);

      // 5. Delete assignment submissions
      await supabase
        .from("assignment_submissions")
        .delete()
        .eq("user_id", student.id);

      // 6. Delete user badges
      await supabase
        .from("user_badges")
        .delete()
        .eq("user_id", student.id);

      // 7. Delete student link codes
      await supabase
        .from("student_link_codes")
        .delete()
        .eq("student_id", student.id);

      // 8. Delete student-parent links
      await supabase
        .from("student_parent_links")
        .delete()
        .eq("student_id", student.id);

      // 9. Delete user roles
      await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", student.id);

      // 10. Delete profile
      await supabase
        .from("profiles")
        .delete()
        .eq("id", student.id);

      toast({
        title: "Student deleted",
        description: `${student.full_name} has been removed from the system`,
      });

      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      console.error("Delete error:", error);
      toast({
        title: "Delete failed",
        description: error.message || "Failed to delete student. Some records may require admin privileges.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!student) return null;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Delete Student
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <p>
              Are you sure you want to delete <strong>{student.full_name}</strong>?
            </p>
            <p className="text-destructive font-medium">
              This action cannot be undone. The following data will be permanently deleted:
            </p>
            <ul className="list-disc list-inside text-sm space-y-1 mt-2">
              <li>Student profile and account</li>
              <li>All attendance records</li>
              <li>Course enrollments and progress</li>
              <li>Quiz attempts and assignment submissions</li>
              <li>Earned badges and achievements</li>
              <li>Parent link codes and connections</li>
            </ul>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Delete Student
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
