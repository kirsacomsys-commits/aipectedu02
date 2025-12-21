import { useState } from "react";
import {
  Search,
  Filter,
  Download,
  Plus,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Fingerprint,
  QrCode,
  IdCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const students = [
  {
    id: "STU001",
    name: "Sarah Johnson",
    email: "sarah.j@school.edu",
    grade: "10th Grade",
    section: "A",
    status: "Active",
    biometric: true,
    attendance: "95%",
    feeStatus: "Paid",
    parent: "Robert Johnson",
    phone: "+1 234-567-8901",
  },
  {
    id: "STU002",
    name: "Michael Chen",
    email: "m.chen@school.edu",
    grade: "11th Grade",
    section: "B",
    status: "Active",
    biometric: true,
    attendance: "88%",
    feeStatus: "Pending",
    parent: "Lisa Chen",
    phone: "+1 234-567-8902",
  },
  {
    id: "STU003",
    name: "Emma Williams",
    email: "emma.w@school.edu",
    grade: "9th Grade",
    section: "A",
    status: "Active",
    biometric: false,
    attendance: "72%",
    feeStatus: "Overdue",
    parent: "David Williams",
    phone: "+1 234-567-8903",
  },
  {
    id: "STU004",
    name: "James Rodriguez",
    email: "james.r@school.edu",
    grade: "12th Grade",
    section: "A",
    status: "Active",
    biometric: true,
    attendance: "98%",
    feeStatus: "Paid",
    parent: "Maria Rodriguez",
    phone: "+1 234-567-8904",
  },
  {
    id: "STU005",
    name: "Olivia Brown",
    email: "olivia.b@school.edu",
    grade: "10th Grade",
    section: "C",
    status: "Inactive",
    biometric: true,
    attendance: "85%",
    feeStatus: "Paid",
    parent: "Thomas Brown",
    phone: "+1 234-567-8905",
  },
];

export default function Students() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Student Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage student records, enrollment, and information
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
          <Button className="gap-2" variant="gradient">
            <Plus className="w-4 h-4" />
            Add Student
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search students by name, ID, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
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
            <Select defaultValue="all">
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon">
              <Filter className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Students table */}
      <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Student</TableHead>
              <TableHead className="font-semibold">ID</TableHead>
              <TableHead className="font-semibold">Grade</TableHead>
              <TableHead className="font-semibold">Attendance</TableHead>
              <TableHead className="font-semibold">Fee Status</TableHead>
              <TableHead className="font-semibold">Biometric</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="text-right font-semibold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id} className="hover:bg-muted/30">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src={`https://api.dicebear.com/7.x/initials/svg?seed=${student.name}`}
                      />
                      <AvatarFallback className="bg-accent/10 text-accent">
                        {student.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{student.name}</p>
                      <p className="text-sm text-muted-foreground">{student.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="font-mono text-sm">{student.id}</span>
                </TableCell>
                <TableCell>
                  {student.grade} - {student.section}
                </TableCell>
                <TableCell>
                  <span
                    className={
                      parseInt(student.attendance) >= 90
                        ? "text-success font-medium"
                        : parseInt(student.attendance) >= 75
                        ? "text-warning font-medium"
                        : "text-destructive font-medium"
                    }
                  >
                    {student.attendance}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      student.feeStatus === "Paid"
                        ? "default"
                        : student.feeStatus === "Pending"
                        ? "secondary"
                        : "destructive"
                    }
                    className={
                      student.feeStatus === "Paid"
                        ? "bg-success/10 text-success border-success/20"
                        : student.feeStatus === "Pending"
                        ? "bg-warning/10 text-warning border-warning/20"
                        : ""
                    }
                  >
                    {student.feeStatus}
                  </Badge>
                </TableCell>
                <TableCell>
                  {student.biometric ? (
                    <Fingerprint className="w-5 h-5 text-success" />
                  ) : (
                    <Fingerprint className="w-5 h-5 text-muted-foreground/30" />
                  )}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={student.status === "Active" ? "default" : "secondary"}
                    className={
                      student.status === "Active"
                        ? "bg-success/10 text-success border-success/20"
                        : ""
                    }
                  >
                    {student.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>
                        <Eye className="w-4 h-4 mr-2" /> View Profile
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Edit className="w-4 h-4 mr-2" /> Edit Details
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <IdCard className="w-4 h-4 mr-2" /> Generate ID Card
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <QrCode className="w-4 h-4 mr-2" /> View QR Code
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Fingerprint className="w-4 h-4 mr-2" /> Enroll Biometric
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
