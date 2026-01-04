import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { GraduationCap, MapPin, Calendar, DollarSign, Search, Building2, Star, Clock, Users } from "lucide-react";

const mockInternships = [
  {
    id: 1,
    title: "Software Engineering Intern",
    company: "Google",
    location: "Mountain View, CA",
    duration: "12 weeks",
    stipend: "$8,000/month",
    deadline: "Jan 15, 2025",
    spots: 50,
    applicants: 1200,
    rating: 4.9,
    description: "Work on real projects with Google engineers. Learn cutting-edge technologies and contribute to products used by billions.",
    skills: ["Python", "Java", "Data Structures", "Algorithms"],
    featured: true,
  },
  {
    id: 2,
    title: "Data Science Intern",
    company: "Microsoft",
    location: "Redmond, WA",
    duration: "10 weeks",
    stipend: "$7,500/month",
    deadline: "Feb 1, 2025",
    spots: 30,
    applicants: 800,
    rating: 4.8,
    description: "Join our data science team to work on machine learning models and analytics solutions for enterprise customers.",
    skills: ["Python", "Machine Learning", "SQL", "Statistics"],
    featured: true,
  },
  {
    id: 3,
    title: "Product Design Intern",
    company: "Airbnb",
    location: "San Francisco, CA",
    duration: "12 weeks",
    stipend: "$6,500/month",
    deadline: "Jan 30, 2025",
    spots: 15,
    applicants: 450,
    rating: 4.7,
    description: "Design intuitive user experiences for Airbnb's mobile and web platforms. Work closely with product and engineering teams.",
    skills: ["Figma", "User Research", "Prototyping", "Visual Design"],
    featured: false,
  },
  {
    id: 4,
    title: "Marketing Intern",
    company: "Spotify",
    location: "New York, NY",
    duration: "8 weeks",
    stipend: "$4,000/month",
    deadline: "Feb 15, 2025",
    spots: 10,
    applicants: 300,
    rating: 4.6,
    description: "Support marketing campaigns for Spotify's growing artist and listener community. Gain hands-on experience in digital marketing.",
    skills: ["Social Media", "Analytics", "Content Creation", "Campaign Management"],
    featured: false,
  },
  {
    id: 5,
    title: "Finance Intern",
    company: "Goldman Sachs",
    location: "New York, NY",
    duration: "10 weeks",
    stipend: "$9,000/month",
    deadline: "Jan 20, 2025",
    spots: 25,
    applicants: 950,
    rating: 4.5,
    description: "Gain exposure to investment banking, trading, or asset management. Work on real financial models and client projects.",
    skills: ["Financial Modeling", "Excel", "Valuation", "Analytical Skills"],
    featured: true,
  },
];

export const InternshipOpportunities = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [fieldFilter, setFieldFilter] = useState("all");
  const [durationFilter, setDurationFilter] = useState("all");

  const filteredInternships = mockInternships.filter(intern => {
    const matchesSearch = intern.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         intern.company.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const featuredInternships = filteredInternships.filter(i => i.featured);
  const regularInternships = filteredInternships.filter(i => !i.featured);

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search internships or companies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={fieldFilter} onValueChange={setFieldFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Field" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Fields</SelectItem>
                <SelectItem value="engineering">Engineering</SelectItem>
                <SelectItem value="data">Data Science</SelectItem>
                <SelectItem value="design">Design</SelectItem>
                <SelectItem value="marketing">Marketing</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
              </SelectContent>
            </Select>
            <Select value={durationFilter} onValueChange={setDurationFilter}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="Duration" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any Duration</SelectItem>
                <SelectItem value="8">8 weeks</SelectItem>
                <SelectItem value="10">10 weeks</SelectItem>
                <SelectItem value="12">12 weeks</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Featured Internships */}
      {featuredInternships.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
            <h2 className="text-xl font-semibold">Featured Internships</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {featuredInternships.map((internship, index) => (
              <motion.div
                key={internship.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="border-primary/20 bg-primary/5 h-full">
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex gap-3">
                          <div className="h-12 w-12 rounded-lg bg-primary/20 flex items-center justify-center">
                            <Building2 className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{internship.title}</h3>
                            <p className="text-muted-foreground">{internship.company}</p>
                          </div>
                        </div>
                        <Badge className="bg-yellow-500/20 text-yellow-700 dark:text-yellow-300">
                          <Star className="h-3 w-3 mr-1 fill-current" />
                          Featured
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-2 text-sm">
                        <Badge variant="outline" className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {internship.location}
                        </Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {internship.duration}
                        </Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          {internship.stipend}
                        </Badge>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {internship.description}
                      </p>

                      <div className="flex flex-wrap gap-1">
                        {internship.skills.map((skill, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Competition</span>
                          <span className="font-medium">{internship.applicants} / {internship.spots} spots</span>
                        </div>
                        <Progress value={(internship.spots / internship.applicants) * 100} className="h-2" />
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>Deadline: {internship.deadline}</span>
                        </div>
                        <Button size="sm">Apply Now</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* All Internships */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">All Internships</h2>
        <div className="grid gap-4">
          {regularInternships.map((internship, index) => (
            <motion.div
              key={internship.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex gap-4">
                      <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <GraduationCap className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <div className="space-y-2">
                        <div>
                          <h3 className="font-semibold">{internship.title}</h3>
                          <p className="text-muted-foreground">{internship.company}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="secondary">{internship.location}</Badge>
                          <Badge variant="secondary">{internship.duration}</Badge>
                          <Badge variant="secondary">{internship.stipend}</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {internship.applicants} applicants
                          </span>
                          <span>•</span>
                          <span>Deadline: {internship.deadline}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline">Learn More</Button>
                      <Button>Apply</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
