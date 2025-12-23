import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, MapPin, Briefcase, DollarSign, Calendar, ExternalLink,
  Loader2, Building2, GraduationCap, Send, CheckCircle2 
} from 'lucide-react';
import { format } from 'date-fns';

interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  job_type: string;
  description: string;
  requirements: string;
  salary_range: string;
  application_url: string;
  is_internship: boolean;
  posted_at: string;
}

interface Application {
  job_id: string;
  status: string;
  applied_at: string;
}

const jobTypes = ['All', 'full-time', 'part-time', 'contract', 'remote'];

export default function JobListings() {
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [showInternships, setShowInternships] = useState(false);
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchJobs();
    if (user) {
      fetchApplications();
    }
  }, [user]);

  const fetchJobs = async () => {
    const { data, error } = await supabase
      .from('job_listings')
      .select('*')
      .eq('is_active', true)
      .order('posted_at', { ascending: false });

    if (!error && data) {
      setJobs(data);
    }
    setLoading(false);
  };

  const fetchApplications = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from('job_applications')
      .select('job_id, status, applied_at')
      .eq('user_id', user.id);

    if (data) {
      setApplications(data);
    }
  };

  const hasApplied = (jobId: string) => {
    return applications.some(a => a.job_id === jobId);
  };

  const handleApply = async () => {
    if (!selectedJob || !user) return;

    setApplying(true);
    
    const { error } = await supabase
      .from('job_applications')
      .insert({
        job_id: selectedJob.id,
        user_id: user.id,
        cover_letter: coverLetter
      });

    setApplying(false);

    if (error) {
      toast({
        title: 'Application Failed',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Application Submitted!',
        description: 'Your application has been sent successfully.'
      });
      setDialogOpen(false);
      setCoverLetter('');
      fetchApplications();
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = 
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'All' || job.job_type === selectedType;
    const matchesInternship = showInternships ? job.is_internship : !job.is_internship;
    return matchesSearch && matchesType && matchesInternship;
  });

  const getJobTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      'full-time': 'bg-success/20 text-success border-success/30',
      'part-time': 'bg-warning/20 text-warning border-warning/30',
      'contract': 'bg-primary/20 text-primary border-primary/30',
      'remote': 'bg-accent/20 text-accent border-accent/30'
    };
    return colors[type] || 'bg-muted text-muted-foreground';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Career Portal</h1>
        <p className="text-muted-foreground mt-1">Discover job opportunities and internships</p>
      </div>

      <Tabs defaultValue="jobs" className="space-y-6">
        <TabsList>
          <TabsTrigger value="jobs" className="gap-2" onClick={() => setShowInternships(false)}>
            <Briefcase className="h-4 w-4" />
            Jobs
          </TabsTrigger>
          <TabsTrigger value="internships" className="gap-2" onClick={() => setShowInternships(true)}>
            <GraduationCap className="h-4 w-4" />
            Internships
          </TabsTrigger>
        </TabsList>

        <TabsContent value="jobs" className="space-y-6">
          <JobContent />
        </TabsContent>

        <TabsContent value="internships" className="space-y-6">
          <JobContent />
        </TabsContent>
      </Tabs>
    </div>
  );

  function JobContent() {
    return (
      <>
        {/* Filters */}
        <Card className="border-border/50">
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search jobs, companies, locations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Job Type" />
                </SelectTrigger>
                <SelectContent>
                  {jobTypes.map(type => (
                    <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Job Listings */}
        {filteredJobs.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Briefcase className="h-16 w-16 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No {showInternships ? 'Internships' : 'Jobs'} Found
              </h3>
              <p className="text-muted-foreground">
                Try adjusting your search filters or check back later.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredJobs.map((job) => (
              <Card key={job.id} className="border-border/50 hover:border-primary/30 transition-colors">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                          <Building2 className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{job.title}</CardTitle>
                          <CardDescription>{job.company}</CardDescription>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <Badge variant="outline" className={getJobTypeBadge(job.job_type)}>
                          {job.job_type}
                        </Badge>
                        {job.is_internship && (
                          <Badge variant="secondary">
                            <GraduationCap className="h-3 w-3 mr-1" />
                            Internship
                          </Badge>
                        )}
                        {hasApplied(job.id) && (
                          <Badge className="bg-success/20 text-success border-success/30">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Applied
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                    {job.description || 'No description available'}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    {job.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        <span>{job.location}</span>
                      </div>
                    )}
                    {job.salary_range && (
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        <span>{job.salary_range}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>Posted {format(new Date(job.posted_at), 'MMM dd, yyyy')}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="gap-2">
                  <Dialog open={dialogOpen && selectedJob?.id === job.id} onOpenChange={(open) => {
                    setDialogOpen(open);
                    if (open) {
                      setSelectedJob(job);
                      setCoverLetter('');
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button disabled={hasApplied(job.id) || !user}>
                        {hasApplied(job.id) ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Applied
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4 mr-2" />
                            Apply Now
                          </>
                        )}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[600px]">
                      <DialogHeader>
                        <DialogTitle>Apply for {job.title}</DialogTitle>
                        <DialogDescription>
                          {job.company} • {job.location}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        {job.requirements && (
                          <div>
                            <h4 className="font-medium text-foreground mb-2">Requirements</h4>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                              {job.requirements}
                            </p>
                          </div>
                        )}
                        <div className="space-y-2">
                          <Label htmlFor="cover-letter">Cover Letter (Optional)</Label>
                          <Textarea
                            id="cover-letter"
                            placeholder="Tell us why you're a great fit for this position..."
                            value={coverLetter}
                            onChange={(e) => setCoverLetter(e.target.value)}
                            className="min-h-[150px]"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleApply} disabled={applying}>
                          {applying && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                          Submit Application
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  
                  {job.application_url && (
                    <Button variant="outline" asChild>
                      <a href={job.application_url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Company Site
                      </a>
                    </Button>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </>
    );
  }
}
