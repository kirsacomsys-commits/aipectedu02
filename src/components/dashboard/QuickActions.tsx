import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserPlus,
  QrCode,
  Fingerprint,
  CreditCard,
  Video,
  FileText,
  Calendar,
  MessageSquare,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Action {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  href?: string;
  dialog?: "addStudent";
}

const actions: Action[] = [
  {
    title: "Add Student",
    icon: UserPlus,
    color: "bg-accent/10 text-accent hover:bg-accent/20",
    dialog: "addStudent",
  },
  {
    title: "QR Scanner",
    icon: QrCode,
    color: "bg-info/10 text-info hover:bg-info/20",
    href: "/attendance",
  },
  {
    title: "Biometric",
    icon: Fingerprint,
    color: "bg-success/10 text-success hover:bg-success/20",
    href: "/attendance",
  },
  {
    title: "Collect Fee",
    icon: CreditCard,
    color: "bg-warning/10 text-warning hover:bg-warning/20",
    href: "/fees",
  },
  {
    title: "Live Class",
    icon: Video,
    color: "bg-destructive/10 text-destructive hover:bg-destructive/20",
    href: "/lms/courses",
  },
  {
    title: "Reports",
    icon: FileText,
    color: "bg-primary/10 text-primary hover:bg-primary/20",
    href: "/student-progress",
  },
  {
    title: "Schedule",
    icon: Calendar,
    color: "bg-accent/10 text-accent hover:bg-accent/20",
    href: "/events",
  },
  {
    title: "Messages",
    icon: MessageSquare,
    color: "bg-info/10 text-info hover:bg-info/20",
    href: "/notifications",
  },
];

export function QuickActions() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
  });

  const handleActionClick = (action: Action) => {
    if (action.dialog === "addStudent") {
      setAddStudentOpen(true);
    } else if (action.href) {
      navigate(action.href);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
            role: 'student',
          },
        },
      });

      if (authError) throw authError;

      toast({
        title: 'Student Added',
        description: `${formData.fullName} has been enrolled successfully.`,
      });

      setFormData({ email: '', password: '', fullName: '', phone: '' });
      setAddStudentOpen(false);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to add student',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card rounded-xl p-6 shadow-md">
      <h3 className="font-semibold text-lg mb-4">Quick Actions</h3>
      <div className="grid grid-cols-4 gap-3">
        {actions.map((action) => (
          <button
            key={action.title}
            onClick={() => handleActionClick(action)}
            className={`flex flex-col items-center justify-center p-4 rounded-xl transition-all duration-200 hover:-translate-y-0.5 ${action.color}`}
          >
            <action.icon className="w-6 h-6 mb-2" />
            <span className="text-xs font-medium text-center">{action.title}</span>
          </button>
        ))}
      </div>
      
      {/* Add Student Dialog */}
      <Dialog open={addStudentOpen} onOpenChange={setAddStudentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Student</DialogTitle>
            <DialogDescription>
              Create a new student account and enroll them in the system.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="student@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone (Optional)</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 234 567 8900"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding Student...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add Student
                </>
              )}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
