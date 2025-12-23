import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  User, Mail, Phone, FileText, Briefcase, GraduationCap, 
  Award, Plus, X, Save, Loader2, Trash2, Download
} from 'lucide-react';

interface Education {
  institution: string;
  degree: string;
  field: string;
  startYear: string;
  endYear: string;
}

interface Experience {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface Resume {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  summary: string;
  education: Education[];
  experience: Experience[];
  skills: string[];
  certifications: string[];
}

export default function ResumeBuilder() {
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [newCertification, setNewCertification] = useState('');
  
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchResume();
    }
  }, [user]);

  const fetchResume = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (data) {
      setResume({
        ...data,
        education: (data.education as unknown as Education[]) || [],
        experience: (data.experience as unknown as Experience[]) || [],
        skills: (data.skills as unknown as string[]) || [],
        certifications: (data.certifications as unknown as string[]) || []
      });
    } else {
      // Create empty resume
      setResume({
        id: '',
        full_name: '',
        email: user.email || '',
        phone: '',
        summary: '',
        education: [],
        experience: [],
        skills: [],
        certifications: []
      });
    }
    setLoading(false);
  };

  const saveResume = async () => {
    if (!user || !resume) return;

    setSaving(true);
    
    const resumeData = {
      user_id: user.id,
      full_name: resume.full_name,
      email: resume.email,
      phone: resume.phone,
      summary: resume.summary,
      education: resume.education as unknown as any,
      experience: resume.experience as unknown as any,
      skills: resume.skills as unknown as any,
      certifications: resume.certifications as unknown as any
    };

    const { error } = await supabase
      .from('resumes')
      .upsert(resumeData, { onConflict: 'user_id' });

    setSaving(false);

    if (error) {
      toast({
        title: 'Save Failed',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Resume Saved!',
        description: 'Your resume has been updated successfully.'
      });
    }
  };

  const addEducation = () => {
    if (!resume) return;
    setResume({
      ...resume,
      education: [...resume.education, {
        institution: '',
        degree: '',
        field: '',
        startYear: '',
        endYear: ''
      }]
    });
  };

  const removeEducation = (index: number) => {
    if (!resume) return;
    setResume({
      ...resume,
      education: resume.education.filter((_, i) => i !== index)
    });
  };

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    if (!resume) return;
    const updated = [...resume.education];
    updated[index] = { ...updated[index], [field]: value };
    setResume({ ...resume, education: updated });
  };

  const addExperience = () => {
    if (!resume) return;
    setResume({
      ...resume,
      experience: [...resume.experience, {
        company: '',
        position: '',
        startDate: '',
        endDate: '',
        description: ''
      }]
    });
  };

  const removeExperience = (index: number) => {
    if (!resume) return;
    setResume({
      ...resume,
      experience: resume.experience.filter((_, i) => i !== index)
    });
  };

  const updateExperience = (index: number, field: keyof Experience, value: string) => {
    if (!resume) return;
    const updated = [...resume.experience];
    updated[index] = { ...updated[index], [field]: value };
    setResume({ ...resume, experience: updated });
  };

  const addSkill = () => {
    if (!resume || !newSkill.trim()) return;
    if (!resume.skills.includes(newSkill.trim())) {
      setResume({ ...resume, skills: [...resume.skills, newSkill.trim()] });
    }
    setNewSkill('');
  };

  const removeSkill = (skill: string) => {
    if (!resume) return;
    setResume({ ...resume, skills: resume.skills.filter(s => s !== skill) });
  };

  const addCertification = () => {
    if (!resume || !newCertification.trim()) return;
    if (!resume.certifications.includes(newCertification.trim())) {
      setResume({ ...resume, certifications: [...resume.certifications, newCertification.trim()] });
    }
    setNewCertification('');
  };

  const removeCertification = (cert: string) => {
    if (!resume) return;
    setResume({ ...resume, certifications: resume.certifications.filter(c => c !== cert) });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!resume) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Resume Builder</h1>
          <p className="text-muted-foreground mt-1">Create and manage your professional resume</p>
        </div>
        <Button onClick={saveResume} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Save Resume
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Info */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={resume.full_name}
                    onChange={(e) => setResume({ ...resume, full_name: e.target.value })}
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={resume.email}
                    onChange={(e) => setResume({ ...resume, email: e.target.value })}
                    placeholder="john@example.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={resume.phone}
                  onChange={(e) => setResume({ ...resume, phone: e.target.value })}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="summary">Professional Summary</Label>
                <Textarea
                  id="summary"
                  value={resume.summary}
                  onChange={(e) => setResume({ ...resume, summary: e.target.value })}
                  placeholder="A brief summary of your professional background and career objectives..."
                  className="min-h-[100px]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Education */}
          <Card className="border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-primary" />
                  Education
                </CardTitle>
                <Button variant="outline" size="sm" onClick={addEducation}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {resume.education.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No education added yet</p>
              ) : (
                resume.education.map((edu, index) => (
                  <div key={index} className="p-4 border border-border rounded-lg space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-sm font-medium text-muted-foreground">Education #{index + 1}</span>
                      <Button variant="ghost" size="icon" onClick={() => removeEducation(index)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Input
                        placeholder="Institution"
                        value={edu.institution}
                        onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                      />
                      <Input
                        placeholder="Degree"
                        value={edu.degree}
                        onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                      />
                      <Input
                        placeholder="Field of Study"
                        value={edu.field}
                        onChange={(e) => updateEducation(index, 'field', e.target.value)}
                      />
                      <div className="flex gap-2">
                        <Input
                          placeholder="Start Year"
                          value={edu.startYear}
                          onChange={(e) => updateEducation(index, 'startYear', e.target.value)}
                        />
                        <Input
                          placeholder="End Year"
                          value={edu.endYear}
                          onChange={(e) => updateEducation(index, 'endYear', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Experience */}
          <Card className="border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-primary" />
                  Work Experience
                </CardTitle>
                <Button variant="outline" size="sm" onClick={addExperience}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {resume.experience.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No experience added yet</p>
              ) : (
                resume.experience.map((exp, index) => (
                  <div key={index} className="p-4 border border-border rounded-lg space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="text-sm font-medium text-muted-foreground">Experience #{index + 1}</span>
                      <Button variant="ghost" size="icon" onClick={() => removeExperience(index)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Input
                        placeholder="Company"
                        value={exp.company}
                        onChange={(e) => updateExperience(index, 'company', e.target.value)}
                      />
                      <Input
                        placeholder="Position"
                        value={exp.position}
                        onChange={(e) => updateExperience(index, 'position', e.target.value)}
                      />
                      <Input
                        placeholder="Start Date"
                        value={exp.startDate}
                        onChange={(e) => updateExperience(index, 'startDate', e.target.value)}
                      />
                      <Input
                        placeholder="End Date"
                        value={exp.endDate}
                        onChange={(e) => updateExperience(index, 'endDate', e.target.value)}
                      />
                    </div>
                    <Textarea
                      placeholder="Job description and responsibilities..."
                      value={exp.description}
                      onChange={(e) => updateExperience(index, 'description', e.target.value)}
                      className="min-h-[80px]"
                    />
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Skills */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                Skills
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Add a skill..."
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                />
                <Button onClick={addSkill}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {resume.skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="gap-1 pr-1">
                    {skill}
                    <button onClick={() => removeSkill(skill)} className="ml-1 hover:text-destructive">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Certifications */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Certifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Add a certification..."
                  value={newCertification}
                  onChange={(e) => setNewCertification(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addCertification()}
                />
                <Button onClick={addCertification}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {resume.certifications.map((cert) => (
                  <Badge key={cert} variant="outline" className="gap-1 pr-1">
                    {cert}
                    <button onClick={() => removeCertification(cert)} className="ml-1 hover:text-destructive">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview Section */}
        <div className="lg:col-span-1">
          <Card className="border-border/50 sticky top-6">
            <CardHeader>
              <CardTitle className="text-lg">Resume Preview</CardTitle>
              <CardDescription>How your resume will look</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {/* Header */}
              <div className="text-center pb-3 border-b border-border">
                <h2 className="text-xl font-bold text-foreground">
                  {resume.full_name || 'Your Name'}
                </h2>
                <div className="text-muted-foreground mt-1 space-y-0.5">
                  {resume.email && <p>{resume.email}</p>}
                  {resume.phone && <p>{resume.phone}</p>}
                </div>
              </div>

              {/* Summary */}
              {resume.summary && (
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Summary</h3>
                  <p className="text-muted-foreground text-xs">{resume.summary}</p>
                </div>
              )}

              {/* Education */}
              {resume.education.length > 0 && (
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Education</h3>
                  {resume.education.map((edu, i) => (
                    <div key={i} className="mb-2">
                      <p className="font-medium text-foreground">{edu.institution}</p>
                      <p className="text-xs text-muted-foreground">
                        {edu.degree} in {edu.field}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {edu.startYear} - {edu.endYear}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Experience */}
              {resume.experience.length > 0 && (
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Experience</h3>
                  {resume.experience.map((exp, i) => (
                    <div key={i} className="mb-2">
                      <p className="font-medium text-foreground">{exp.position}</p>
                      <p className="text-xs text-muted-foreground">{exp.company}</p>
                      <p className="text-xs text-muted-foreground">
                        {exp.startDate} - {exp.endDate}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Skills */}
              {resume.skills.length > 0 && (
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Skills</h3>
                  <div className="flex flex-wrap gap-1">
                    {resume.skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
