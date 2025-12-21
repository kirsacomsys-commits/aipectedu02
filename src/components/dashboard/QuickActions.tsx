import { Button } from "@/components/ui/button";
import {
  UserPlus,
  QrCode,
  Fingerprint,
  CreditCard,
  Video,
  FileText,
  Calendar,
  MessageSquare,
} from "lucide-react";

const actions = [
  {
    title: "Add Student",
    icon: UserPlus,
    color: "bg-accent/10 text-accent hover:bg-accent/20",
  },
  {
    title: "QR Scanner",
    icon: QrCode,
    color: "bg-info/10 text-info hover:bg-info/20",
  },
  {
    title: "Biometric",
    icon: Fingerprint,
    color: "bg-success/10 text-success hover:bg-success/20",
  },
  {
    title: "Collect Fee",
    icon: CreditCard,
    color: "bg-warning/10 text-warning hover:bg-warning/20",
  },
  {
    title: "Live Class",
    icon: Video,
    color: "bg-destructive/10 text-destructive hover:bg-destructive/20",
  },
  {
    title: "Reports",
    icon: FileText,
    color: "bg-primary/10 text-primary hover:bg-primary/20",
  },
  {
    title: "Schedule",
    icon: Calendar,
    color: "bg-accent/10 text-accent hover:bg-accent/20",
  },
  {
    title: "Messages",
    icon: MessageSquare,
    color: "bg-info/10 text-info hover:bg-info/20",
  },
];

export function QuickActions() {
  return (
    <div className="bg-card rounded-xl p-6 shadow-md">
      <h3 className="font-semibold text-lg mb-4">Quick Actions</h3>
      <div className="grid grid-cols-4 gap-3">
        {actions.map((action) => (
          <button
            key={action.title}
            className={`flex flex-col items-center justify-center p-4 rounded-xl transition-all duration-200 hover:-translate-y-0.5 ${action.color}`}
          >
            <action.icon className="w-6 h-6 mb-2" />
            <span className="text-xs font-medium text-center">{action.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
