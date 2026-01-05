import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Briefcase, MapPin, Clock, DollarSign, Search, Building2, BookmarkPlus, ExternalLink, Filter } from "lucide-react";

const mockJobs = [
  {
    id: 1,
    title: "Junior Software Developer",
    company: "TechCorp Solutions",
    location: "San Francisco, CA",
    type: "Full-time",
    salary: "$70,000 - $90,000",
    posted: "2 days ago",
    description: "We're looking for a passionate junior developer to join our growing team. You'll work on cutting-edge web applications using React and Node.js.",
    requirements: ["Bachelor's in CS or related field", "Knowledge of JavaScript/TypeScript", "Familiarity with React", "Strong problem-solving skills"],
    benefits: ["Health insurance", "401k matching", "Remote work options", "Professional development budget"],
    applicants: 45,
    saved: false,
  },
  {
    id: 2,
    title: "Data Analyst",
    company: "Analytics Pro",
    location: "New York, NY",
    type: "Full-time",
    salary: "$65,000 - $85,000",
    posted: "1 week ago",
    description: "Join our data team to help derive insights from complex datasets. You'll work with SQL, Python, and visualization tools.",
    requirements: ["Experience with SQL", "Python/R proficiency", "Statistical analysis skills", "Tableau or Power BI experience"],
    benefits: ["Flexible hours", "Learning stipend", "Team events", "Gym membership"],
    applicants: 78,
    saved: true,
  },
  {
    id: 3,
    title: "UX Designer",
    company: "Creative Studio",
    location: "Remote",
    type: "Contract",
    salary: "$50 - $70/hour",
    posted: "3 days ago",
    description: "Design intuitive user experiences for mobile and web applications. Collaborate with developers and stakeholders.",
    requirements: ["3+ years UX experience", "Figma proficiency", "User research skills", "Portfolio required"],
    benefits: ["Fully remote", "Flexible schedule", "Project bonuses"],
    applicants: 32,
    saved: false,
  },
  {
    id: 4,
    title: "Marketing Coordinator",
    company: "Growth Marketing Inc",
    location: "Chicago, IL",
    type: "Part-time",
    salary: "$25 - $35/hour",
    posted: "5 days ago",
    description: "Support marketing campaigns and social media initiatives. Great opportunity for students seeking marketing experience.",
    requirements: ["Marketing coursework", "Social media savvy", "Strong communication", "Creative mindset"],
    benefits: ["Mentorship program", "Networking events", "Resume building"],
    applicants: 23,
    saved: false,
  },
];

const JobListings = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [jobs, setJobs] = useState(mockJobs);
  const [selectedJob, setSelectedJob] = useState<typeof mockJobs[0] | null>(null);

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || job.type === typeFilter;
    const matchesLocation = locationFilter === "all" || 
                           (locationFilter === "remote" && job.location === "Remote") ||
                           (locationFilter === "onsite" && job.location !== "Remote");
    return matchesSearch && matchesType && matchesLocation;
  });

  const toggleSave = (jobId: number) => {
    setJobs(jobs.map(job => 
      job.id === jobId ? { ...job, saved: !job.saved } : job
    ));
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search jobs or companies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="Job Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Full-time">Full-time</SelectItem>
                <SelectItem value="Part-time">Part-time</SelectItem>
                <SelectItem value="Contract">Contract</SelectItem>
              </SelectContent>
            </Select>
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                <SelectItem value="remote">Remote</SelectItem>
                <SelectItem value="onsite">On-site</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground">
          Showing {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''}
        </p>
        <Button variant="outline" size="sm">
          <Filter className="h-4 w-4 mr-2" />
          More Filters
        </Button>
      </div>

      {/* Job Cards */}
      <div className="grid gap-4">
        {filteredJobs.map((job, index) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex gap-4">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div className="space-y-2">
                      <div>
                        <h3 className="font-semibold text-lg">{job.title}</h3>
                        <p className="text-muted-foreground">{job.company}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {job.location}
                        </Badge>
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {job.type}
                        </Badge>
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          {job.salary}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {job.description}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Posted {job.posted}</span>
                        <span>•</span>
                        <span>{job.applicants} applicants</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex md:flex-col gap-2 md:items-end">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button onClick={() => setSelectedJob(job)}>
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>{job.title}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-6 pt-4">
                          <div className="flex items-center gap-4">
                            <div className="h-16 w-16 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Building2 className="h-8 w-8 text-primary" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-xl">{job.company}</h3>
                              <div className="flex flex-wrap gap-2 mt-1">
                                <Badge variant="outline">{job.location}</Badge>
                                <Badge variant="outline">{job.type}</Badge>
                                <Badge variant="outline">{job.salary}</Badge>
                              </div>
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-semibold mb-2">About the Role</h4>
                            <p className="text-muted-foreground">{job.description}</p>
                          </div>

                          <div>
                            <h4 className="font-semibold mb-2">Requirements</h4>
                            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                              {job.requirements.map((req, i) => (
                                <li key={i}>{req}</li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-semibold mb-2">Benefits</h4>
                            <div className="flex flex-wrap gap-2">
                              {job.benefits.map((benefit, i) => (
                                <Badge key={i} variant="secondary">{benefit}</Badge>
                              ))}
                            </div>
                          </div>

                          <div className="flex gap-3 pt-4">
                            <Button className="flex-1">
                              Apply Now
                              <ExternalLink className="h-4 w-4 ml-2" />
                            </Button>
                            <Button variant="outline" onClick={() => toggleSave(job.id)}>
                              <BookmarkPlus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button 
                      variant={job.saved ? "secondary" : "outline"} 
                      size="icon"
                      onClick={() => toggleSave(job.id)}
                    >
                      <BookmarkPlus className={`h-4 w-4 ${job.saved ? 'fill-current' : ''}`} />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default JobListings;
