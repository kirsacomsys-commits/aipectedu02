import { useRef } from 'react';
import { Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface Student {
  id: string;
  full_name: string;
  email: string | null;
  avatar_url: string | null;
}

interface StudentIdCardProps {
  student: Student | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StudentIdCard({ student, open, onOpenChange }: StudentIdCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!cardRef.current || !student) return;

    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        backgroundColor: null,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [85.6, 54], // Standard ID card size
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, 85.6, 54);
      pdf.save(`${student.full_name.replace(/\s+/g, '_')}_ID_Card.pdf`);
    } catch (error) {
      console.error('Error generating ID card:', error);
    }
  };

  if (!student) return null;

  const initials = student.full_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Student ID Card</DialogTitle>
        </DialogHeader>
        
        {/* ID Card Preview */}
        <div
          ref={cardRef}
          className="relative w-full aspect-[1.586] rounded-xl overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-accent shadow-xl"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/30 -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white/30 translate-y-1/2 -translate-x-1/2" />
          </div>
          
          {/* Card Content */}
          <div className="relative h-full p-4 flex flex-col text-white">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-lg font-bold tracking-tight">STUDENT ID</h3>
                <p className="text-xs opacity-80">Education Management System</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <span className="text-xs font-bold">EMS</span>
              </div>
            </div>
            
            {/* Student Info */}
            <div className="flex items-center gap-3 flex-1">
              <Avatar className="h-16 w-16 border-2 border-white/30">
                <AvatarImage
                  src={student.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${student.full_name}`}
                />
                <AvatarFallback className="bg-white/20 text-white text-lg">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-base truncate">{student.full_name}</h4>
                <p className="text-xs opacity-80 truncate">{student.email || 'No email'}</p>
                <p className="text-xs mt-1 font-mono opacity-70">
                  ID: {student.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
            </div>
            
            {/* Footer */}
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/20">
              <div className="text-xs opacity-70">
                <p>Issued: {new Date().toLocaleDateString()}</p>
              </div>
              <div className="text-xs opacity-70">
                <p>Valid: 1 Year</p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-4">
          <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
            <X className="w-4 h-4 mr-2" />
            Close
          </Button>
          <Button className="flex-1" onClick={handleDownload}>
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
