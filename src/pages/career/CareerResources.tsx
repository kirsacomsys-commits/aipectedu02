import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search, FileText, Video, Link2, BookOpen, Lightbulb, 
  Target, Users, Loader2, ExternalLink 
} from 'lucide-react';

interface Resource {
  id: string;
  title: string;
  description: string;
  resource_type: string;
  content: string;
  external_url: string;
  category: string;
}

const resourceTypes = [
  { value: 'all', label: 'All', icon: BookOpen },
  { value: 'article', label: 'Articles', icon: FileText },
  { value: 'video', label: 'Videos', icon: Video },
  { value: 'guide', label: 'Guides', icon: Target },
  { value: 'tip', label: 'Tips', icon: Lightbulb }
];

const categories = ['All', 'Interview Prep', 'Resume Writing', 'Networking', 'Career Development', 'Industry Insights'];

// Sample resources for demo
const sampleResources: Resource[] = [
  {
    id: '1',
    title: 'How to Ace Your Technical Interview',
    description: 'A comprehensive guide to preparing for and excelling in technical interviews at top companies.',
    resource_type: 'guide',
    content: '',
    external_url: '',
    category: 'Interview Prep'
  },
  {
    id: '2',
    title: 'Building a Standout Resume',
    description: 'Learn the key elements that make a resume stand out to recruiters and hiring managers.',
    resource_type: 'article',
    content: '',
    external_url: '',
    category: 'Resume Writing'
  },
  {
    id: '3',
    title: 'Networking Strategies for Students',
    description: 'Effective networking tips specifically designed for students entering the workforce.',
    resource_type: 'tip',
    content: '',
    external_url: '',
    category: 'Networking'
  },
  {
    id: '4',
    title: 'Understanding Industry Trends 2024',
    description: 'Stay ahead with insights into the latest industry trends and job market dynamics.',
    resource_type: 'article',
    content: '',
    external_url: '',
    category: 'Industry Insights'
  },
  {
    id: '5',
    title: 'Salary Negotiation Techniques',
    description: 'Learn how to negotiate your salary confidently and effectively.',
    resource_type: 'guide',
    content: '',
    external_url: '',
    category: 'Career Development'
  },
  {
    id: '6',
    title: 'Mock Interview Practice Tips',
    description: 'Get the most out of your mock interview sessions with these proven strategies.',
    resource_type: 'tip',
    content: '',
    external_url: '',
    category: 'Interview Prep'
  }
];

export default function CareerResources() {
  const [resources, setResources] = useState<Resource[]>(sampleResources);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('career_resources')
      .select('*')
      .order('created_at', { ascending: false });

    if (data && data.length > 0) {
      setResources(data);
    }
    setLoading(false);
  };

  const getTypeIcon = (type: string) => {
    const typeConfig = resourceTypes.find(t => t.value === type);
    return typeConfig?.icon || FileText;
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'article': 'bg-primary/20 text-primary border-primary/30',
      'video': 'bg-destructive/20 text-destructive border-destructive/30',
      'guide': 'bg-success/20 text-success border-success/30',
      'tip': 'bg-warning/20 text-warning border-warning/30'
    };
    return colors[type] || 'bg-muted text-muted-foreground';
  };

  const filteredResources = resources.filter(resource => {
    const matchesSearch = 
      resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || resource.resource_type === selectedType;
    const matchesCategory = selectedCategory === 'All' || resource.category === selectedCategory;
    return matchesSearch && matchesType && matchesCategory;
  });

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
        <h1 className="text-3xl font-bold text-foreground">Career Resources</h1>
        <p className="text-muted-foreground mt-1">Guides, tips, and resources to help you succeed in your career</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: FileText, label: 'Articles', count: resources.filter(r => r.resource_type === 'article').length },
          { icon: Video, label: 'Videos', count: resources.filter(r => r.resource_type === 'video').length },
          { icon: Target, label: 'Guides', count: resources.filter(r => r.resource_type === 'guide').length },
          { icon: Lightbulb, label: 'Tips', count: resources.filter(r => r.resource_type === 'tip').length }
        ].map((stat) => (
          <Card key={stat.label} className="border-border/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.count}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="border-border/50">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resource Type Tabs */}
      <Tabs value={selectedType} onValueChange={setSelectedType}>
        <TabsList className="flex-wrap h-auto gap-1">
          {resourceTypes.map((type) => (
            <TabsTrigger key={type.value} value={type.value} className="gap-2">
              <type.icon className="h-4 w-4" />
              {type.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedType} className="mt-6">
          {filteredResources.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <BookOpen className="h-16 w-16 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Resources Found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filters.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResources.map((resource) => {
                const Icon = getTypeIcon(resource.resource_type);
                return (
                  <Card 
                    key={resource.id} 
                    className="border-border/50 hover:border-primary/30 transition-all duration-300 group cursor-pointer"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                        <Badge variant="outline" className={getTypeColor(resource.resource_type)}>
                          {resource.resource_type}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg group-hover:text-primary transition-colors line-clamp-2">
                        {resource.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {resource.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary">{resource.category}</Badge>
                        {resource.external_url && (
                          <Button variant="ghost" size="sm" asChild>
                            <a href={resource.external_url} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Career Tips Section */}
      <Card className="border-border/50 bg-gradient-to-br from-primary/5 to-accent/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-warning" />
            Quick Career Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              'Always tailor your resume to the specific job posting',
              'Practice the STAR method for behavioral interviews',
              'Network actively on LinkedIn and attend industry events',
              'Keep learning new skills relevant to your field',
              'Research the company thoroughly before interviews',
              'Follow up with a thank-you email after interviews'
            ].map((tip, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-medium text-primary">{index + 1}</span>
                </div>
                <p className="text-sm text-muted-foreground">{tip}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
