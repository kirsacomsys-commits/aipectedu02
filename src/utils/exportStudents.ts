import { Student } from "@/hooks/useStudents";

export function exportStudentsToCSV(students: Student[]): void {
  const headers = ["ID", "Full Name", "Email", "Status", "Attendance Rate", "Enrollments"];
  
  const rows = students.map(student => [
    student.id,
    student.full_name,
    student.email || "",
    student.status,
    `${student.attendance_rate || 0}%`,
    student.enrollments_count || 0,
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map(row => 
      row.map(cell => 
        typeof cell === "string" && cell.includes(",") 
          ? `"${cell}"` 
          : cell
      ).join(",")
    ),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  
  link.setAttribute("href", url);
  link.setAttribute("download", `students_export_${new Date().toISOString().split("T")[0]}.csv`);
  link.style.visibility = "hidden";
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
