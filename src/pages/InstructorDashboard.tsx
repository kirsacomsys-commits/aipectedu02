import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Plus, BookOpen, Users, FileText, Video, Edit, Trash2, GraduationCap, Loader2 } from 'lucide-react';

interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty_level: string;
  duration_hours: number;
  is_published: boolean;
  thumbnail_url: string;
  created_at: string;
}

interface Lesson {
  id: string;
  course_id: string;
  title: string;
  description: string;
  content: string;
  video_url: string;
  order_index: number;
  duration_minutes: number;
}

interface Assignment {
  id: string;
  course_id: string;
  title: string;
  description: string;
  due_date: string;
  max_score: number;
  created_at: string;
}

export default function InstructorDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Course form state
  const [courseDialogOpen, setCourseDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    category: '',
    difficulty_level: 'beginner',
    duration_hours: 0,
    thumbnail_url: '',
    is_published: false
  });

  // Lesson form state
  const [lessonDialogOpen, setLessonDialogOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    content: '',
    video_url: '',
    duration_minutes: 0
  });

  // Assignment form state
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [assignmentForm, setAssignmentForm] = useState({
    title: '',
    description: '',
    due_date: '',
    max_score: 100
  });

  useEffect(() => {
    if (user) {
      fetchCourses();
    }
  }, [user]);

  useEffect(() => {
    if (selectedCourse) {
      fetchLessons(selectedCourse.id);
      fetchAssignments(selectedCourse.id);
    }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    if (!user) return;
    setLoading(true);
    
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('instructor_id', user.id)
      .order('created_at', { ascending: false });
    
    if (data && !error) {
      setCourses(data);
      if (data.length > 0 && !selectedCourse) {
        setSelectedCourse(data[0]);
      }
    }
    setLoading(false);
  };

  const fetchLessons = async (courseId: string) => {
    const { data } = await supabase
      .from('lessons')
      .select('*')
      .eq('course_id', courseId)
      .order('order_index', { ascending: true });
    
    setLessons(data || []);
  };

  const fetchAssignments = async (courseId: string) => {
    const { data } = await supabase
      .from('assignments')
      .select('*')
      .eq('course_id', courseId)
      .order('created_at', { ascending: false });
    
    setAssignments(data || []);
  };

  // Course CRUD
  const handleSaveCourse = async () => {
    if (!user) return;
    setSaving(true);
    
    if (editingCourse) {
      const { error } = await supabase
        .from('courses')
        .update(courseForm)
        .eq('id', editingCourse.id);
      
      if (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Course updated successfully' });
        fetchCourses();
      }
    } else {
      const { error } = await supabase
        .from('courses')
        .insert({ ...courseForm, instructor_id: user.id });
      
      if (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Course created successfully' });
        fetchCourses();
      }
    }
    
    setSaving(false);
    setCourseDialogOpen(false);
    resetCourseForm();
  };

  const handleDeleteCourse = async (courseId: string) => {
    const { error } = await supabase.from('courses').delete().eq('id', courseId);
    
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Course deleted' });
      if (selectedCourse?.id === courseId) {
        setSelectedCourse(null);
      }
      fetchCourses();
    }
  };

  // Lesson CRUD
  const handleSaveLesson = async () => {
    if (!selectedCourse) return;
    setSaving(true);
    
    if (editingLesson) {
      const { error } = await supabase
        .from('lessons')
        .update(lessonForm)
        .eq('id', editingLesson.id);
      
      if (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Lesson updated' });
        fetchLessons(selectedCourse.id);
      }
    } else {
      const { error } = await supabase
        .from('lessons')
        .insert({ 
          ...lessonForm, 
          course_id: selectedCourse.id,
          order_index: lessons.length + 1
        });
      
      if (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Lesson created' });
        fetchLessons(selectedCourse.id);
      }
    }
    
    setSaving(false);
    setLessonDialogOpen(false);
    resetLessonForm();
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!selectedCourse) return;
    
    const { error } = await supabase.from('lessons').delete().eq('id', lessonId);
    
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Lesson deleted' });
      fetchLessons(selectedCourse.id);
    }
  };

  // Assignment CRUD
  const handleSaveAssignment = async () => {
    if (!selectedCourse) return;
    setSaving(true);
    
    if (editingAssignment) {
      const { error } = await supabase
        .from('assignments')
        .update(assignmentForm)
        .eq('id', editingAssignment.id);
      
      if (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Assignment updated' });
        fetchAssignments(selectedCourse.id);
      }
    } else {
      const { error } = await supabase
        .from('assignments')
        .insert({ ...assignmentForm, course_id: selectedCourse.id });
      
      if (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: 'Success', description: 'Assignment created' });
        fetchAssignments(selectedCourse.id);
      }
    }
    
    setSaving(false);
    setAssignmentDialogOpen(false);
    resetAssignmentForm();
  };

  const handleDeleteAssignment = async (assignmentId: string) => {
    if (!selectedCourse) return;
    
    const { error } = await supabase.from('assignments').delete().eq('id', assignmentId);
    
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Assignment deleted' });
      fetchAssignments(selectedCourse.id);
    }
  };

  const resetCourseForm = () => {
    setCourseForm({
      title: '',
      description: '',
      category: '',
      difficulty_level: 'beginner',
      duration_hours: 0,
      thumbnail_url: '',
      is_published: false
    });
    setEditingCourse(null);
  };

  const resetLessonForm = () => {
    setLessonForm({
      title: '',
      description: '',
      content: '',
      video_url: '',
      duration_minutes: 0
    });
    setEditingLesson(null);
  };

  const resetAssignmentForm = () => {
    setAssignmentForm({
      title: '',
      description: '',
      due_date: '',
      max_score: 100
    });
    setEditingAssignment(null);
  };

  const openEditCourse = (course: Course) => {
    setEditingCourse(course);
    setCourseForm({
      title: course.title,
      description: course.description || '',
      category: course.category || '',
      difficulty_level: course.difficulty_level || 'beginner',
      duration_hours: course.duration_hours || 0,
      thumbnail_url: course.thumbnail_url || '',
      is_published: course.is_published
    });
    setCourseDialogOpen(true);
  };

  const openEditLesson = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setLessonForm({
      title: lesson.title,
      description: lesson.description || '',
      content: lesson.content || '',
      video_url: lesson.video_url || '',
      duration_minutes: lesson.duration_minutes || 0
    });
    setLessonDialogOpen(true);
  };

  const openEditAssignment = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setAssignmentForm({
      title: assignment.title,
      description: assignment.description || '',
      due_date: assignment.due_date || '',
      max_score: assignment.max_score || 100
    });
    setAssignmentDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Instructor Dashboard</h1>
          <p className="text-muted-foreground">Manage your courses, lessons, and assignments</p>
        </div>
        <Dialog open={courseDialogOpen} onOpenChange={(open) => { setCourseDialogOpen(open); if (!open) resetCourseForm(); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Course
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingCourse ? 'Edit Course' : 'Create New Course'}</DialogTitle>
              <DialogDescription>Fill in the details for your course</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={courseForm.title}
                    onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                    placeholder="Course title"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    value={courseForm.category}
                    onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                    placeholder="e.g., Technology, Business"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  placeholder="Course description"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Select 
                    value={courseForm.difficulty_level} 
                    onValueChange={(value) => setCourseForm({ ...courseForm, difficulty_level: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (hours)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={courseForm.duration_hours}
                    onChange={(e) => setCourseForm({ ...courseForm, duration_hours: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="thumbnail">Thumbnail URL</Label>
                  <Input
                    id="thumbnail"
                    value={courseForm.thumbnail_url}
                    onChange={(e) => setCourseForm({ ...courseForm, thumbnail_url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="published"
                  checked={courseForm.is_published}
                  onCheckedChange={(checked) => setCourseForm({ ...courseForm, is_published: checked })}
                />
                <Label htmlFor="published">Publish course</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCourseDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveCourse} disabled={saving || !courseForm.title}>
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editingCourse ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{courses.length}</div>
            <p className="text-xs text-muted-foreground">
              {courses.filter(c => c.is_published).length} published
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Lessons</CardTitle>
            <Video className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lessons.length}</div>
            <p className="text-xs text-muted-foreground">in selected course</p>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assignments</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assignments.length}</div>
            <p className="text-xs text-muted-foreground">in selected course</p>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
            <p className="text-xs text-muted-foreground">enrolled students</p>
          </CardContent>
        </Card>
      </div>

      {courses.length === 0 ? (
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No courses yet</h3>
            <p className="text-muted-foreground mb-4">Create your first course to get started</p>
            <Button onClick={() => setCourseDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Course
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-4">
          {/* Course List */}
          <Card className="border-border/50 lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-lg">Your Courses</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${
                    selectedCourse?.id === course.id 
                      ? 'bg-primary/10 border border-primary/20' 
                      : 'hover:bg-muted/50'
                  }`}
                  onClick={() => setSelectedCourse(course)}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm truncate">{course.title}</p>
                    <Badge variant={course.is_published ? 'default' : 'outline'} className="text-xs">
                      {course.is_published ? 'Live' : 'Draft'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{course.category}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Course Content */}
          <div className="lg:col-span-3 space-y-4">
            {selectedCourse && (
              <>
                <Card className="border-border/50">
                  <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                      <CardTitle>{selectedCourse.title}</CardTitle>
                      <CardDescription>{selectedCourse.description}</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEditCourse(selectedCourse)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteCourse(selectedCourse.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                </Card>

                <Tabs defaultValue="lessons">
                  <TabsList>
                    <TabsTrigger value="lessons">Lessons</TabsTrigger>
                    <TabsTrigger value="assignments">Assignments</TabsTrigger>
                  </TabsList>

                  <TabsContent value="lessons" className="space-y-4">
                    <div className="flex justify-end">
                      <Dialog open={lessonDialogOpen} onOpenChange={(open) => { setLessonDialogOpen(open); if (!open) resetLessonForm(); }}>
                        <DialogTrigger asChild>
                          <Button size="sm">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Lesson
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>{editingLesson ? 'Edit Lesson' : 'Add New Lesson'}</DialogTitle>
                          </DialogHeader>
                          <div className="grid gap-4 py-4">
                            <div className="space-y-2">
                              <Label>Title</Label>
                              <Input
                                value={lessonForm.title}
                                onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                                placeholder="Lesson title"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Description</Label>
                              <Textarea
                                value={lessonForm.description}
                                onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
                                placeholder="Brief description"
                                rows={2}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Content</Label>
                              <Textarea
                                value={lessonForm.content}
                                onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                                placeholder="Lesson content..."
                                rows={4}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Video URL</Label>
                                <Input
                                  value={lessonForm.video_url}
                                  onChange={(e) => setLessonForm({ ...lessonForm, video_url: e.target.value })}
                                  placeholder="https://youtube.com/embed/..."
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Duration (minutes)</Label>
                                <Input
                                  type="number"
                                  value={lessonForm.duration_minutes}
                                  onChange={(e) => setLessonForm({ ...lessonForm, duration_minutes: parseInt(e.target.value) || 0 })}
                                />
                              </div>
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setLessonDialogOpen(false)}>Cancel</Button>
                            <Button onClick={handleSaveLesson} disabled={saving || !lessonForm.title}>
                              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                              {editingLesson ? 'Update' : 'Create'}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>

                    {lessons.length === 0 ? (
                      <Card className="border-border/50">
                        <CardContent className="py-8 text-center">
                          <p className="text-muted-foreground">No lessons yet. Add your first lesson.</p>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="space-y-2">
                        {lessons.map((lesson, index) => (
                          <Card key={lesson.id} className="border-border/50">
                            <CardContent className="py-3 flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                                  {index + 1}
                                </div>
                                <div>
                                  <p className="font-medium">{lesson.title}</p>
                                  <p className="text-sm text-muted-foreground">{lesson.duration_minutes} min</p>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button variant="ghost" size="sm" onClick={() => openEditLesson(lesson)}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => handleDeleteLesson(lesson.id)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="assignments" className="space-y-4">
                    <div className="flex justify-end">
                      <Dialog open={assignmentDialogOpen} onOpenChange={(open) => { setAssignmentDialogOpen(open); if (!open) resetAssignmentForm(); }}>
                        <DialogTrigger asChild>
                          <Button size="sm">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Assignment
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>{editingAssignment ? 'Edit Assignment' : 'Add New Assignment'}</DialogTitle>
                          </DialogHeader>
                          <div className="grid gap-4 py-4">
                            <div className="space-y-2">
                              <Label>Title</Label>
                              <Input
                                value={assignmentForm.title}
                                onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })}
                                placeholder="Assignment title"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Description</Label>
                              <Textarea
                                value={assignmentForm.description}
                                onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })}
                                placeholder="Assignment instructions..."
                                rows={4}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Due Date</Label>
                                <Input
                                  type="datetime-local"
                                  value={assignmentForm.due_date}
                                  onChange={(e) => setAssignmentForm({ ...assignmentForm, due_date: e.target.value })}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Max Score</Label>
                                <Input
                                  type="number"
                                  value={assignmentForm.max_score}
                                  onChange={(e) => setAssignmentForm({ ...assignmentForm, max_score: parseInt(e.target.value) || 100 })}
                                />
                              </div>
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setAssignmentDialogOpen(false)}>Cancel</Button>
                            <Button onClick={handleSaveAssignment} disabled={saving || !assignmentForm.title}>
                              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                              {editingAssignment ? 'Update' : 'Create'}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>

                    {assignments.length === 0 ? (
                      <Card className="border-border/50">
                        <CardContent className="py-8 text-center">
                          <p className="text-muted-foreground">No assignments yet. Add your first assignment.</p>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="space-y-2">
                        {assignments.map((assignment) => (
                          <Card key={assignment.id} className="border-border/50">
                            <CardContent className="py-3 flex items-center justify-between">
                              <div>
                                <p className="font-medium">{assignment.title}</p>
                                <p className="text-sm text-muted-foreground">
                                  Due: {assignment.due_date ? new Date(assignment.due_date).toLocaleDateString() : 'No due date'} • Max: {assignment.max_score} pts
                                </p>
                              </div>
                              <div className="flex gap-2">
                                <Button variant="ghost" size="sm" onClick={() => openEditAssignment(assignment)}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => handleDeleteAssignment(assignment.id)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
