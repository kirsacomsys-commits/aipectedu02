import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Compass, BookOpen, Video, Users, Target, TrendingUp, 
  Play, Clock, Star, ChevronRight, Lightbulb, Award,
  Calendar, ExternalLink, FileText
} from "lucide-react";

const careerPaths = [
  {
    title: "Software Engineering",
    description: "Build applications and systems that power the digital world",
    salary: "$85,000 - $150,000",
    growth: "+22%",
    skills: ["Programming", "Problem Solving", "System Design"],
    courses: 12,
    mentors: 5,
  },
  {
    title: "Data Science",
    description: "Extract insights from data to drive business decisions",
    salary: "$90,000 - $160,000",
    growth: "+28%",
    skills: ["Statistics", "Machine Learning", "Python"],
    courses: 10,
    mentors: 4,
  },
  {
    title: "Product Management",
    description: "Lead product strategy and cross-functional teams",
    salary: "$100,000 - $180,000",
    growth: "+18%",
    skills: ["Strategy", "Communication", "Analytics"],
    courses: 8,
    mentors: 6,
  },
  {
    title: "UX Design",
    description: "Create intuitive and delightful user experiences",
    salary: "$75,000 - $130,000",
    growth: "+15%",
    skills: ["Design Thinking", "Prototyping", "Research"],
    courses: 9,
    mentors: 3,
  },
];

const resources = [
  {
    type: "article",
    title: "How to Ace Your Technical Interview",
    author: "Sarah Johnson",
    duration: "8 min read",
    category: "Interviews",
    featured: true,
  },
  {
    type: "video",
    title: "Building Your Personal Brand on LinkedIn",
    author: "Mike Chen",
    duration: "25 min",
    category: "Networking",
    featured: true,
  },
  {
    type: "article",
    title: "Negotiating Your First Job Offer",
    author: "Emily Davis",
    duration: "12 min read",
    category: "Salary",
    featured: false,
  },
  {
    type: "video",
    title: "From Bootcamp to Big Tech",
    author: "Alex Rivera",
    duration: "45 min",
    category: "Career Stories",
    featured: false,
  },
];

const workshops = [
  {
    title: "Resume Review Workshop",
    date: "Jan 15, 2025",
    time: "2:00 PM - 4:00 PM",
    host: "Career Services",
    spots: 15,
    registered: 12,
  },
  {
    title: "Mock Interview Practice",
    date: "Jan 18, 2025",
    time: "10:00 AM - 12:00 PM",
    host: "Industry Partners",
    spots: 20,
    registered: 18,
  },
  {
    title: "Networking Strategies",
    date: "Jan 22, 2025",
    time: "3:00 PM - 5:00 PM",
    host: "Alumni Association",
    spots: 25,
    registered: 10,
  },
];

const CareerResources = () => {
  const [selectedPath, setSelectedPath] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <Tabs defaultValue="explore" className="space-y-6">
        <TabsList className="grid grid-cols-4 w-full max-w-2xl">
          <TabsTrigger value="explore">
            <Compass className="h-4 w-4 mr-2" />
            Explore Careers
          </TabsTrigger>
          <TabsTrigger value="resources">
            <BookOpen className="h-4 w-4 mr-2" />
            Resources
          </TabsTrigger>
          <TabsTrigger value="workshops">
            <Calendar className="h-4 w-4 mr-2" />
            Workshops
          </TabsTrigger>
          <TabsTrigger value="assessment">
            <Target className="h-4 w-4 mr-2" />
            Assessment
          </TabsTrigger>
        </TabsList>

        <TabsContent value="explore" className="space-y-6">
          {/* Career Paths */}
          <div className="grid md:grid-cols-2 gap-4">
            {careerPaths.map((path, index) => (
              <motion.div
                key={path.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card 
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedPath === path.title ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedPath(path.title)}
                >
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-lg">{path.title}</h3>
                          <p className="text-sm text-muted-foreground">{path.description}</p>
                        </div>
                        <Badge className="bg-green-500/20 text-green-700 dark:text-green-300">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          {path.growth}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-4 text-sm">
                        <span className="font-medium">{path.salary}</span>
                        <span className="text-muted-foreground">avg. salary</span>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {path.skills.map((skill) => (
                          <Badge key={skill} variant="secondary" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{path.courses} courses</span>
                          <span>{path.mentors} mentors</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Career Quiz CTA */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <Lightbulb className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Not sure which path is right for you?</h3>
                    <p className="text-sm text-muted-foreground">Take our career assessment quiz to discover your strengths</p>
                  </div>
                </div>
                <Button>
                  Take the Quiz
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resources" className="space-y-6">
          {/* Featured Resources */}
          <div className="grid md:grid-cols-2 gap-4">
            {resources.filter(r => r.featured).map((resource, index) => (
              <motion.div
                key={resource.title}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full">
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="flex items-start gap-4">
                        <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${
                          resource.type === 'video' ? 'bg-red-500/20' : 'bg-blue-500/20'
                        }`}>
                          {resource.type === 'video' ? (
                            <Video className="h-6 w-6 text-red-500" />
                          ) : (
                            <FileText className="h-6 w-6 text-blue-500" />
                          )}
                        </div>
                        <div className="flex-1">
                          <Badge variant="outline" className="mb-2">{resource.category}</Badge>
                          <h3 className="font-semibold">{resource.title}</h3>
                          <p className="text-sm text-muted-foreground">by {resource.author}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {resource.duration}
                        </span>
                        <Button size="sm">
                          {resource.type === 'video' ? (
                            <>
                              <Play className="h-4 w-4 mr-2" />
                              Watch
                            </>
                          ) : (
                            <>
                              Read
                              <ExternalLink className="h-4 w-4 ml-2" />
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* All Resources */}
          <Card>
            <CardHeader>
              <CardTitle>All Resources</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {resources.map((resource, index) => (
                  <motion.div
                    key={resource.title}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {resource.type === 'video' ? (
                        <Video className="h-5 w-5 text-red-500" />
                      ) : (
                        <FileText className="h-5 w-5 text-blue-500" />
                      )}
                      <div>
                        <p className="font-medium">{resource.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {resource.author} • {resource.duration}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">{resource.category}</Badge>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workshops" className="space-y-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workshops.map((workshop, index) => (
              <motion.div
                key={workshop.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full">
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold">{workshop.title}</h3>
                        <p className="text-sm text-muted-foreground">Hosted by {workshop.host}</p>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{workshop.date}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>{workshop.time}</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Spots Available</span>
                          <span className="font-medium">{workshop.spots - workshop.registered} left</span>
                        </div>
                        <Progress value={(workshop.registered / workshop.spots) * 100} className="h-2" />
                      </div>

                      <Button className="w-full">Register Now</Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="assessment" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Skills Assessment */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Skills Assessment
                </CardTitle>
                <CardDescription>
                  Evaluate your current skills and identify areas for growth
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {[
                    { skill: "Technical Skills", score: 75 },
                    { skill: "Communication", score: 85 },
                    { skill: "Problem Solving", score: 70 },
                    { skill: "Leadership", score: 60 },
                    { skill: "Teamwork", score: 90 },
                  ].map((item) => (
                    <div key={item.skill} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{item.skill}</span>
                        <span className="font-medium">{item.score}%</span>
                      </div>
                      <Progress value={item.score} className="h-2" />
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="w-full">
                  Retake Assessment
                </Button>
              </CardContent>
            </Card>

            {/* Personality Type */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Personality Profile
                </CardTitle>
                <CardDescription>
                  Understand your work style and preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-6 bg-muted/50 rounded-lg">
                  <div className="text-4xl font-bold text-primary mb-2">ENFP</div>
                  <p className="text-lg font-medium">The Campaigner</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Enthusiastic, creative, and sociable. You excel in roles that allow 
                    you to inspire and connect with others.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <Award className="h-5 w-5 mx-auto mb-1 text-primary" />
                    <p className="text-sm font-medium">Innovation</p>
                    <p className="text-xs text-muted-foreground">Top Strength</p>
                  </div>
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <Star className="h-5 w-5 mx-auto mb-1 text-primary" />
                    <p className="text-sm font-medium">Adaptability</p>
                    <p className="text-xs text-muted-foreground">Key Trait</p>
                  </div>
                </div>
                <Button variant="outline" className="w-full">
                  View Full Profile
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Career Match */}
          <Card>
            <CardHeader>
              <CardTitle>Your Top Career Matches</CardTitle>
              <CardDescription>Based on your skills and personality assessment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  { title: "Product Manager", match: 92 },
                  { title: "UX Designer", match: 88 },
                  { title: "Marketing Manager", match: 85 },
                ].map((career, index) => (
                  <motion.div
                    key={career.title}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 border rounded-lg text-center"
                  >
                    <div className="text-3xl font-bold text-primary mb-1">{career.match}%</div>
                    <p className="font-medium">{career.title}</p>
                    <p className="text-xs text-muted-foreground">Match Score</p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CareerResources;
