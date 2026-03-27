import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  FileText, User, Briefcase, GraduationCap, Award, Code, 
  Plus, Trash2, Download, Eye, CheckCircle2, AlertCircle
} from "lucide-react";
import { ResumePreviewDialog, type ResumeTemplate } from "@/components/resume/ResumePreviewDialog";
import { jsPDF } from "jspdf";
import { useToast } from "@/hooks/use-toast";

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

const ResumeBuilder = () => {
  const [activeSection, setActiveSection] = useState("personal");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ResumeTemplate>("modern");
  const { toast } = useToast();
  const [completionScore] = useState(45);
  
  const [personalInfo, setPersonalInfo] = useState({
    fullName: "John Doe",
    email: "john.doe@university.edu",
    phone: "+1 (555) 123-4567",
    linkedin: "linkedin.com/in/johndoe",
    portfolio: "",
    summary: "Motivated computer science student with a passion for software development and data analysis.",
  });

  const [experiences, setExperiences] = useState<Experience[]>([
    {
      id: "1",
      title: "Software Development Intern",
      company: "Tech Startup Inc.",
      duration: "Jun 2024 - Aug 2024",
      description: "Developed React components and REST APIs.",
    },
  ]);

  const [education, setEducation] = useState<Education[]>([
    {
      id: "1",
      degree: "Bachelor of Science in Computer Science",
      institution: "State University",
      year: "Expected May 2025",
      gpa: "3.8",
    },
  ]);

  const [skills, setSkills] = useState(["JavaScript", "Python", "React", "Node.js", "SQL", "Git"]);
  const [newSkill, setNewSkill] = useState("");

  const addExperience = () => {
    setExperiences([...experiences, {
      id: Date.now().toString(),
      title: "",
      company: "",
      duration: "",
      description: "",
    }]);
  };

  const removeExperience = (id: string) => {
    setExperiences(experiences.filter(exp => exp.id !== id));
  };

  const addEducation = () => {
    setEducation([...education, {
      id: Date.now().toString(),
      degree: "",
      institution: "",
      year: "",
      gpa: "",
    }]);
  };

  const removeEducation = (id: string) => {
    setEducation(education.filter(edu => edu.id !== id));
  };

  const addSkill = () => {
    if (newSkill && !skills.includes(newSkill)) {
      setSkills([...skills, newSkill]);
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const pdfColors: Record<ResumeTemplate, { accent: [number, number, number]; text: [number, number, number] }> = {
    modern: { accent: [37, 99, 235], text: [17, 24, 39] },
    classic: { accent: [75, 85, 99], text: [17, 24, 39] },
    creative: { accent: [126, 34, 206], text: [17, 24, 39] },
    minimal: { accent: [156, 163, 175], text: [55, 65, 81] },
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    const colors = pdfColors[selectedTemplate];
    let y = 20;
    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const maxWidth = pageWidth - margin * 2;

    // Name
    doc.setFontSize(selectedTemplate === "minimal" ? 18 : 22);
    doc.setFont(selectedTemplate === "classic" ? "times" : "helvetica", "bold");
    doc.setTextColor(...colors.text);
    doc.text(personalInfo.fullName || "Your Name", pageWidth / 2, y, { align: "center" });
    y += 8;

    // Contact
    doc.setFontSize(9);
    doc.setFont(selectedTemplate === "classic" ? "times" : "helvetica", "normal");
    doc.setTextColor(120, 120, 120);
    const contact = [personalInfo.email, personalInfo.phone, personalInfo.linkedin, personalInfo.portfolio].filter(Boolean).join(" | ");
    doc.text(contact, pageWidth / 2, y, { align: "center" });
    y += 10;

    const addSection = (title: string) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.setDrawColor(...colors.accent);
      doc.line(margin, y, pageWidth - margin, y);
      y += 6;
      doc.setFontSize(selectedTemplate === "minimal" ? 9 : 11);
      doc.setFont(selectedTemplate === "classic" ? "times" : "helvetica", "bold");
      doc.setTextColor(...colors.accent);
      doc.text(title.toUpperCase(), margin, y);
      y += 6;
      doc.setTextColor(...colors.text);
    };

    // Summary
    if (personalInfo.summary) {
      addSection("Professional Summary");
      doc.setFontSize(10);
      doc.setFont(selectedTemplate === "classic" ? "times" : "helvetica", "normal");
      const lines = doc.splitTextToSize(personalInfo.summary, maxWidth);
      doc.text(lines, margin, y);
      y += lines.length * 5 + 4;
    }

    // Experience
    if (experiences.some(e => e.title)) {
      addSection("Experience");
      experiences.filter(e => e.title).forEach((exp) => {
        if (y > 260) { doc.addPage(); y = 20; }
        doc.setFontSize(10);
        doc.setFont(selectedTemplate === "classic" ? "times" : "helvetica", "bold");
        doc.text(exp.title, margin, y);
        doc.setFont(selectedTemplate === "classic" ? "times" : "helvetica", "normal");
        doc.text(exp.duration, pageWidth - margin, y, { align: "right" });
        y += 5;
        doc.setFont(selectedTemplate === "classic" ? "times" : "helvetica", "italic");
        doc.text(exp.company, margin, y);
        y += 5;
        if (exp.description) {
          doc.setFont(selectedTemplate === "classic" ? "times" : "helvetica", "normal");
          const descLines = doc.splitTextToSize(exp.description, maxWidth);
          doc.text(descLines, margin, y);
          y += descLines.length * 5;
        }
        y += 3;
      });
    }

    // Education
    if (education.some(e => e.degree)) {
      addSection("Education");
      education.filter(e => e.degree).forEach((edu) => {
        if (y > 260) { doc.addPage(); y = 20; }
        doc.setFontSize(10);
        doc.setFont(selectedTemplate === "classic" ? "times" : "helvetica", "bold");
        doc.text(edu.degree, margin, y);
        doc.setFont(selectedTemplate === "classic" ? "times" : "helvetica", "normal");
        doc.text(edu.year, pageWidth - margin, y, { align: "right" });
        y += 5;
        doc.text(`${edu.institution}${edu.gpa ? ` — GPA: ${edu.gpa}` : ""}`, margin, y);
        y += 7;
      });
    }

    // Skills
    if (skills.length > 0) {
      addSection("Skills");
      doc.setFontSize(10);
      doc.setFont(selectedTemplate === "classic" ? "times" : "helvetica", "normal");
      doc.text(skills.join("  •  "), margin, y);
    }

    doc.save(`${personalInfo.fullName || "resume"}.pdf`);
    toast({ title: "PDF Downloaded", description: `Your ${selectedTemplate} resume has been saved.` });
  };

  const tips = [
    { icon: CheckCircle2, text: "Strong action verbs used", type: "success" },
    { icon: CheckCircle2, text: "Contact information complete", type: "success" },
    { icon: AlertCircle, text: "Add more quantifiable achievements", type: "warning" },
    { icon: AlertCircle, text: "Portfolio link recommended", type: "warning" },
  ];

  return (
    <>
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Editor Section */}
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Resume Editor
                </CardTitle>
                <CardDescription>Build your professional resume step by step</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)}>
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                <Button size="sm" onClick={downloadPDF}>
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={activeSection} onValueChange={setActiveSection}>
              <TabsList className="grid grid-cols-5 mb-6">
                <TabsTrigger value="personal" className="text-xs sm:text-sm">
                  <User className="h-4 w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Personal</span>
                </TabsTrigger>
                <TabsTrigger value="experience" className="text-xs sm:text-sm">
                  <Briefcase className="h-4 w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Experience</span>
                </TabsTrigger>
                <TabsTrigger value="education" className="text-xs sm:text-sm">
                  <GraduationCap className="h-4 w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Education</span>
                </TabsTrigger>
                <TabsTrigger value="skills" className="text-xs sm:text-sm">
                  <Code className="h-4 w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Skills</span>
                </TabsTrigger>
                <TabsTrigger value="extras" className="text-xs sm:text-sm">
                  <Award className="h-4 w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Extras</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="personal" className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      value={personalInfo.fullName}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={personalInfo.email}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={personalInfo.phone}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedin">LinkedIn</Label>
                    <Input
                      id="linkedin"
                      value={personalInfo.linkedin}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, linkedin: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="portfolio">Portfolio URL</Label>
                    <Input
                      id="portfolio"
                      placeholder="https://yourportfolio.com"
                      value={personalInfo.portfolio}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, portfolio: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="summary">Professional Summary</Label>
                  <Textarea
                    id="summary"
                    rows={4}
                    value={personalInfo.summary}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, summary: e.target.value })}
                  />
                </div>
              </TabsContent>

              <TabsContent value="experience" className="space-y-4">
                {experiences.map((exp, index) => (
                  <Card key={exp.id}>
                    <CardContent className="pt-4">
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="font-medium">Experience {index + 1}</h4>
                        <Button variant="ghost" size="icon" onClick={() => removeExperience(exp.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Job Title</Label>
                          <Input
                            value={exp.title}
                            onChange={(e) => {
                              const updated = experiences.map(ex =>
                                ex.id === exp.id ? { ...ex, title: e.target.value } : ex
                              );
                              setExperiences(updated);
                            }}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Company</Label>
                          <Input
                            value={exp.company}
                            onChange={(e) => {
                              const updated = experiences.map(ex =>
                                ex.id === exp.id ? { ...ex, company: e.target.value } : ex
                              );
                              setExperiences(updated);
                            }}
                          />
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                          <Label>Duration</Label>
                          <Input
                            value={exp.duration}
                            placeholder="e.g., Jun 2024 - Aug 2024"
                            onChange={(e) => {
                              const updated = experiences.map(ex =>
                                ex.id === exp.id ? { ...ex, duration: e.target.value } : ex
                              );
                              setExperiences(updated);
                            }}
                          />
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                          <Label>Description</Label>
                          <Textarea
                            value={exp.description}
                            rows={3}
                            onChange={(e) => {
                              const updated = experiences.map(ex =>
                                ex.id === exp.id ? { ...ex, description: e.target.value } : ex
                              );
                              setExperiences(updated);
                            }}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                <Button variant="outline" className="w-full" onClick={addExperience}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Experience
                </Button>
              </TabsContent>

              <TabsContent value="education" className="space-y-4">
                {education.map((edu, index) => (
                  <Card key={edu.id}>
                    <CardContent className="pt-4">
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="font-medium">Education {index + 1}</h4>
                        <Button variant="ghost" size="icon" onClick={() => removeEducation(edu.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2 sm:col-span-2">
                          <Label>Degree</Label>
                          <Input
                            value={edu.degree}
                            onChange={(e) => {
                              const updated = education.map(ed =>
                                ed.id === edu.id ? { ...ed, degree: e.target.value } : ed
                              );
                              setEducation(updated);
                            }}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Institution</Label>
                          <Input
                            value={edu.institution}
                            onChange={(e) => {
                              const updated = education.map(ed =>
                                ed.id === edu.id ? { ...ed, institution: e.target.value } : ed
                              );
                              setEducation(updated);
                            }}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Year</Label>
                          <Input
                            value={edu.year}
                            onChange={(e) => {
                              const updated = education.map(ed =>
                                ed.id === edu.id ? { ...ed, year: e.target.value } : ed
                              );
                              setEducation(updated);
                            }}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>GPA</Label>
                          <Input
                            value={edu.gpa}
                            onChange={(e) => {
                              const updated = education.map(ed =>
                                ed.id === edu.id ? { ...ed, gpa: e.target.value } : ed
                              );
                              setEducation(updated);
                            }}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                <Button variant="outline" className="w-full" onClick={addEducation}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Education
                </Button>
              </TabsContent>

              <TabsContent value="skills" className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a skill..."
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addSkill()}
                  />
                  <Button onClick={addSkill}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="px-3 py-1 cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
                      onClick={() => removeSkill(skill)}
                    >
                      {skill}
                      <Trash2 className="h-3 w-3 ml-2" />
                    </Badge>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">Click on a skill to remove it</p>
              </TabsContent>

              <TabsContent value="extras" className="space-y-4">
                <div className="space-y-2">
                  <Label>Certifications</Label>
                  <Input placeholder="e.g., AWS Certified Developer" />
                </div>
                <div className="space-y-2">
                  <Label>Projects</Label>
                  <Textarea placeholder="Describe a notable project..." rows={3} />
                </div>
                <div className="space-y-2">
                  <Label>Awards & Honors</Label>
                  <Input placeholder="e.g., Dean's List 2024" />
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Completion Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span className="font-medium">{completionScore}%</span>
              </div>
              <Progress value={completionScore} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Resume Tips</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tips.map((tip, index) => (
              <div key={index} className="flex items-start gap-2">
                <tip.icon className={`h-4 w-4 mt-0.5 ${tip.type === 'success' ? 'text-green-500' : 'text-yellow-500'}`} />
                <span className="text-sm">{tip.text}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Templates</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2">
            {(['modern', 'classic', 'creative', 'minimal'] as ResumeTemplate[]).map((tpl) => (
              <Button
                key={tpl}
                variant={selectedTemplate === tpl ? "default" : "outline"}
                size="sm"
                className="h-20 capitalize"
                onClick={() => setSelectedTemplate(tpl)}
              >
                {tpl}
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
    <ResumePreviewDialog
      open={previewOpen}
      onOpenChange={setPreviewOpen}
      personalInfo={personalInfo}
      experiences={experiences}
      education={education}
      skills={skills}
      template={selectedTemplate}
    />
    </>
  );
};

export default ResumeBuilder;
