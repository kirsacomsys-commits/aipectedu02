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

export type ResumeTemplate = "modern" | "classic" | "creative" | "minimal" | "executive" | "academic";

const templateStyles: Record<ResumeTemplate, {
  container: string;
  name: string;
  contact: string;
  sectionTitle: string;
  separator: string;
  jobTitle: string;
  body: string;
  meta: string;
  skillWrapper: string;
  skill: string;
}> = {
  modern: {
    container: "bg-white text-gray-900 p-8 space-y-5 font-sans text-sm",
    name: "text-2xl font-bold tracking-tight text-blue-700",
    contact: "text-xs text-gray-500",
    sectionTitle: "text-xs font-bold uppercase tracking-widest text-blue-600 mb-2",
    separator: "bg-blue-200",
    jobTitle: "font-semibold text-gray-900",
    body: "text-gray-700",
    meta: "text-xs text-gray-500",
    skillWrapper: "flex flex-wrap gap-2",
    skill: "bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs font-medium",
  },
  classic: {
    container: "bg-white text-gray-900 p-8 space-y-5 font-serif text-sm",
    name: "text-2xl font-bold tracking-tight text-gray-900",
    contact: "text-xs text-gray-600",
    sectionTitle: "text-xs font-bold uppercase tracking-widest text-gray-500 mb-2",
    separator: "bg-gray-300",
    jobTitle: "font-semibold text-gray-900",
    body: "text-gray-800",
    meta: "text-xs text-gray-500",
    skillWrapper: "",
    skill: "",
  },
  creative: {
    container: "bg-gradient-to-br from-purple-50 to-pink-50 text-gray-900 p-8 space-y-5 font-sans text-sm border-l-4 border-purple-500",
    name: "text-2xl font-extrabold tracking-tight text-purple-700",
    contact: "text-xs text-purple-500",
    sectionTitle: "text-xs font-bold uppercase tracking-widest text-purple-600 mb-2",
    separator: "bg-purple-200",
    jobTitle: "font-semibold text-purple-900",
    body: "text-gray-700",
    meta: "text-xs text-purple-400",
    skillWrapper: "flex flex-wrap gap-2",
    skill: "bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full text-xs font-medium",
  },
  minimal: {
    container: "bg-white text-gray-800 p-10 space-y-6 font-mono text-xs",
    name: "text-xl font-normal tracking-wide uppercase text-gray-800",
    contact: "text-[10px] text-gray-400 tracking-wide",
    sectionTitle: "text-[10px] font-normal uppercase tracking-[0.25em] text-gray-400 mb-2",
    separator: "bg-gray-200",
    jobTitle: "font-medium text-gray-800",
    body: "text-gray-600",
    meta: "text-[10px] text-gray-400",
    skillWrapper: "",
    skill: "",
  },
  executive: {
    container: "bg-white text-gray-900 p-8 space-y-5 font-serif text-sm border-t-4 border-amber-700",
    name: "text-3xl font-bold tracking-tight text-amber-900",
    contact: "text-xs text-amber-700",
    sectionTitle: "text-xs font-bold uppercase tracking-widest text-amber-800 mb-2 border-b border-amber-300 pb-1",
    separator: "bg-amber-300",
    jobTitle: "font-bold text-gray-900",
    body: "text-gray-800 leading-relaxed",
    meta: "text-xs text-amber-700",
    skillWrapper: "flex flex-wrap gap-2",
    skill: "bg-amber-50 text-amber-900 px-3 py-1 rounded border border-amber-200 text-xs font-medium",
  },
  academic: {
    container: "bg-white text-gray-900 p-8 space-y-5 font-serif text-sm border-l-[6px] border-red-800",
    name: "text-2xl font-bold tracking-tight text-red-900",
    contact: "text-xs text-red-700 italic",
    sectionTitle: "text-sm font-bold text-red-800 mb-2 italic",
    separator: "bg-red-200",
    jobTitle: "font-semibold text-gray-900 italic",
    body: "text-gray-800 leading-relaxed",
    meta: "text-xs text-red-700",
    skillWrapper: "flex flex-wrap gap-2",
    skill: "bg-red-50 text-red-800 px-2 py-0.5 rounded text-xs font-medium border border-red-200",
  },
};

interface ResumePreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  personalInfo: PersonalInfo;
  experiences: Experience[];
  education: Education[];
  skills: string[];
  template?: ResumeTemplate;
}

export function ResumePreviewDialog({
  open, onOpenChange, personalInfo, experiences, education, skills, template = "classic",
}: ResumePreviewDialogProps) {
  const s = templateStyles[template];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Resume Preview — {template.charAt(0).toUpperCase() + template.slice(1)}</DialogTitle>
        </DialogHeader>
        <div id="resume-preview" className={s.container}>
          <div className="text-center space-y-1">
            <h1 className={s.name}>{personalInfo.fullName || "Your Name"}</h1>
            <p className={s.contact}>
              {[personalInfo.email, personalInfo.phone, personalInfo.linkedin, personalInfo.portfolio]
                .filter(Boolean).join(" • ")}
            </p>
          </div>

          {personalInfo.summary && (
            <>
              <Separator className={s.separator} />
              <div>
                <h2 className={s.sectionTitle}>Professional Summary</h2>
                <p className={`${s.body} leading-relaxed`}>{personalInfo.summary}</p>
              </div>
            </>
          )}

          {experiences.length > 0 && experiences.some(e => e.title) && (
            <>
              <Separator className={s.separator} />
              <div>
                <h2 className={s.sectionTitle}>Experience</h2>
                <div className="space-y-3">
                  {experiences.filter(e => e.title).map((exp) => (
                    <div key={exp.id}>
                      <div className="flex justify-between items-baseline">
                        <h3 className={s.jobTitle}>{exp.title}</h3>
                        <span className={s.meta}>{exp.duration}</span>
                      </div>
                      <p className={s.meta}>{exp.company}</p>
                      {exp.description && <p className={`${s.body} mt-1`}>{exp.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {education.length > 0 && education.some(e => e.degree) && (
            <>
              <Separator className={s.separator} />
              <div>
                <h2 className={s.sectionTitle}>Education</h2>
                <div className="space-y-2">
                  {education.filter(e => e.degree).map((edu) => (
                    <div key={edu.id} className="flex justify-between items-baseline">
                      <div>
                        <h3 className={s.jobTitle}>{edu.degree}</h3>
                        <p className={s.meta}>{edu.institution}{edu.gpa ? ` — GPA: ${edu.gpa}` : ""}</p>
                      </div>
                      <span className={s.meta}>{edu.year}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {skills.length > 0 && (
            <>
              <Separator className={s.separator} />
              <div>
                <h2 className={s.sectionTitle}>Skills</h2>
                {s.skillWrapper ? (
                  <div className={s.skillWrapper}>
                    {skills.map((skill) => (
                      <span key={skill} className={s.skill}>{skill}</span>
                    ))}
                  </div>
                ) : (
                  <p className={s.body}>{skills.join(" • ")}</p>
                )}
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
