import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  portfolio: string;
  summary: string;
}

interface Experience {
  id: string;
  title: string;
  company: string;
  duration: string;
  description: string;
}

interface Education {
  id: string;
  degree: string;
  institution: string;
  year: string;
  gpa: string;
}

interface ResumePreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  personalInfo: PersonalInfo;
  experiences: Experience[];
  education: Education[];
  skills: string[];
}

export function ResumePreviewDialog({
  open,
  onOpenChange,
  personalInfo,
  experiences,
  education,
  skills,
}: ResumePreviewDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Resume Preview</DialogTitle>
        </DialogHeader>
        <div id="resume-preview" className="bg-white text-black p-8 space-y-5 font-serif text-sm">
          {/* Header */}
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold tracking-tight">{personalInfo.fullName || "Your Name"}</h1>
            <p className="text-xs text-gray-600">
              {[personalInfo.email, personalInfo.phone, personalInfo.linkedin, personalInfo.portfolio]
                .filter(Boolean)
                .join(" • ")}
            </p>
          </div>

          {/* Summary */}
          {personalInfo.summary && (
            <>
              <Separator className="bg-gray-300" />
              <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">Professional Summary</h2>
                <p className="text-gray-800 leading-relaxed">{personalInfo.summary}</p>
              </div>
            </>
          )}

          {/* Experience */}
          {experiences.length > 0 && experiences.some(e => e.title) && (
            <>
              <Separator className="bg-gray-300" />
              <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Experience</h2>
                <div className="space-y-3">
                  {experiences.filter(e => e.title).map((exp) => (
                    <div key={exp.id}>
                      <div className="flex justify-between items-baseline">
                        <h3 className="font-semibold">{exp.title}</h3>
                        <span className="text-xs text-gray-500">{exp.duration}</span>
                      </div>
                      <p className="text-gray-600 text-xs">{exp.company}</p>
                      {exp.description && <p className="text-gray-700 mt-1">{exp.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Education */}
          {education.length > 0 && education.some(e => e.degree) && (
            <>
              <Separator className="bg-gray-300" />
              <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Education</h2>
                <div className="space-y-2">
                  {education.filter(e => e.degree).map((edu) => (
                    <div key={edu.id} className="flex justify-between items-baseline">
                      <div>
                        <h3 className="font-semibold">{edu.degree}</h3>
                        <p className="text-gray-600 text-xs">{edu.institution}{edu.gpa ? ` — GPA: ${edu.gpa}` : ""}</p>
                      </div>
                      <span className="text-xs text-gray-500">{edu.year}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Skills */}
          {skills.length > 0 && (
            <>
              <Separator className="bg-gray-300" />
              <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Skills</h2>
                <p className="text-gray-800">{skills.join(" • ")}</p>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
