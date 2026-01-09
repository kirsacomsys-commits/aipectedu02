import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { 
  Award, 
  Plus, 
  Edit, 
  Trash2, 
  Gift, 
  Loader2,
  Search,
  Users,
  UsersRound,
  Filter
} from 'lucide-react';

interface AchievementBadge {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  category: string;
  requirement_type: string;
  requirement_value: number;
  created_at: string;
}

interface UserProfile {
  user_id: string;
  full_name: string | null;
  email: string;
}

interface UserWithStats extends UserProfile {
  courses_completed: number;
  lessons_completed: number;
  quizzes_completed: number;
  perfect_quizzes: number;
  avg_quiz_score: number;
  avg_assignment_score: number;
}

interface BadgeRarityInfo {
  count: number;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  percentage: number;
}

const REQUIREMENT_TYPES = [
  { value: 'courses_completed', label: 'Courses Completed' },
  { value: 'lessons_completed', label: 'Lessons Completed' },
  { value: 'quizzes_completed', label: 'Quizzes Completed' },
  { value: 'perfect_quizzes', label: 'Perfect Quiz Scores' },
  { value: 'quiz_avg_score', label: 'Quiz Average Score' },
  { value: 'assignment_avg_score', label: 'Assignment Average Score' },
  { value: 'manual', label: 'Manually Awarded' }
];

const BADGE_ICONS = ['🏆', '⭐', '🎯', '🔥', '💎', '🎖️', '🥇', '🥈', '🥉', '📚', '🎓', '💡', '🚀', '⚡', '🌟'];

const CATEGORIES = ['completion', 'excellence', 'consistency', 'special', 'milestone'];

const BULK_CRITERIA = [
  { value: 'all', label: 'All Students' },
  { value: 'courses_completed', label: 'Completed X+ Courses' },
  { value: 'lessons_completed', label: 'Completed X+ Lessons' },
  { value: 'quizzes_completed', label: 'Completed X+ Quizzes' },
  { value: 'perfect_quizzes', label: 'X+ Perfect Quiz Scores' },
  { value: 'quiz_avg_score', label: 'Quiz Avg Score ≥ X%' },
  { value: 'assignment_avg_score', label: 'Assignment Avg Score ≥ X%' }
];

export default function BadgeManagement() {
  const [badges, setBadges] = useState<AchievementBadge[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [badgeRarity, setBadgeRarity] = useState<Record<string, BadgeRarityInfo>>({});
  const [totalUsers, setTotalUsers] = useState(0);
  
  // Dialog states
  const [showBadgeDialog, setShowBadgeDialog] = useState(false);
  const [showAwardDialog, setShowAwardDialog] = useState(false);
  const [showBulkAwardDialog, setShowBulkAwardDialog] = useState(false);
  const [editingBadge, setEditingBadge] = useState<AchievementBadge | null>(null);
  const [selectedBadge, setSelectedBadge] = useState<AchievementBadge | null>(null);
  const [selectedUserId, setSelectedUserId] = useState('');
  
  // Bulk award state
  const [bulkCriteria, setBulkCriteria] = useState('all');
  const [bulkCriteriaValue, setBulkCriteriaValue] = useState(1);
  const [eligibleUsers, setEligibleUsers] = useState<UserWithStats[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());
  const [loadingEligible, setLoadingEligible] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: '🏆',
    category: 'completion',
    requirement_type: 'courses_completed',
    requirement_value: 1
  });

  const { toast } = useToast();

  useEffect(() => {
    fetchBadges();
    fetchUsers();
    fetchBadgeRarity();
  }, []);

  const fetchBadges = async () => {
    const { data, error } = await supabase
      .from('achievement_badges')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching badges:', error);
    } else {
      setBadges(data || []);
    }
    setLoading(false);
  };

  const fetchUsers = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('user_id, full_name, email')
      .order('full_name');

    if (error) {
      console.error('Error fetching users:', error);
    } else {
      setUsers(data || []);
    }
  };

  const fetchBadgeRarity = async () => {
    try {
      const [{ data: allUserBadges }, { count: userCount }] = await Promise.all([
        supabase.from('user_badges').select('badge_id'),
        supabase.from('profiles').select('*', { count: 'exact', head: true })
      ]);

      setTotalUsers(userCount || 1);

      // Calculate badge counts
      const badgeCounts: Record<string, number> = {};
      (allUserBadges || []).forEach(ub => {
        badgeCounts[ub.badge_id] = (badgeCounts[ub.badge_id] || 0) + 1;
      });

      // Get all badges to calculate rarity for each
      const { data: allBadges } = await supabase.from('achievement_badges').select('id');

      const rarityMap: Record<string, BadgeRarityInfo> = {};
      (allBadges || []).forEach(badge => {
        const count = badgeCounts[badge.id] || 0;
        const percentage = userCount ? (count / userCount) * 100 : 0;

        let rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
        if (percentage > 50) rarity = 'common';
        else if (percentage > 25) rarity = 'uncommon';
        else if (percentage > 10) rarity = 'rare';
        else if (percentage > 1) rarity = 'epic';
        else rarity = 'legendary';

        rarityMap[badge.id] = { count, rarity, percentage };
      });

      setBadgeRarity(rarityMap);
    } catch (error) {
      console.error('Error fetching badge rarity:', error);
    }
  };

  const getRarityStyles = (rarity: string) => {
    const styles: Record<string, { bg: string; text: string }> = {
      common: { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-600 dark:text-slate-400' },
      uncommon: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400' },
      rare: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' },
      epic: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400' },
      legendary: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400' }
    };
    return styles[rarity] || styles.common;
  };

  const openCreateDialog = () => {
    setEditingBadge(null);
    setFormData({
      name: '',
      description: '',
      icon: '🏆',
      category: 'completion',
      requirement_type: 'courses_completed',
      requirement_value: 1
    });
    setShowBadgeDialog(true);
  };

  const openEditDialog = (badge: AchievementBadge) => {
    setEditingBadge(badge);
    setFormData({
      name: badge.name,
      description: badge.description || '',
      icon: badge.icon,
      category: badge.category,
      requirement_type: badge.requirement_type,
      requirement_value: badge.requirement_value
    });
    setShowBadgeDialog(true);
  };

  const handleSaveBadge = async () => {
    if (!formData.name.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Badge name is required.',
        variant: 'destructive'
      });
      return;
    }

    setSaving(true);

    try {
      if (editingBadge) {
        // Update existing badge
        const { error } = await supabase
          .from('achievement_badges')
          .update({
            name: formData.name,
            description: formData.description || null,
            icon: formData.icon,
            category: formData.category,
            requirement_type: formData.requirement_type,
            requirement_value: formData.requirement_value
          })
          .eq('id', editingBadge.id);

        if (error) throw error;

        toast({
          title: 'Badge Updated',
          description: `${formData.name} has been updated successfully.`
        });
      } else {
        // Create new badge
        const { error } = await supabase
          .from('achievement_badges')
          .insert({
            name: formData.name,
            description: formData.description || null,
            icon: formData.icon,
            category: formData.category,
            requirement_type: formData.requirement_type,
            requirement_value: formData.requirement_value
          });

        if (error) throw error;

        toast({
          title: 'Badge Created',
          description: `${formData.name} has been created successfully.`
        });
      }

      setShowBadgeDialog(false);
      fetchBadges();
    } catch (error) {
      console.error('Error saving badge:', error);
      toast({
        title: 'Error',
        description: 'Failed to save badge. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBadge = async (badge: AchievementBadge) => {
    if (!confirm(`Are you sure you want to delete "${badge.name}"? This will also remove it from all students who earned it.`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('achievement_badges')
        .delete()
        .eq('id', badge.id);

      if (error) throw error;

      toast({
        title: 'Badge Deleted',
        description: `${badge.name} has been deleted.`
      });
      fetchBadges();
    } catch (error) {
      console.error('Error deleting badge:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete badge.',
        variant: 'destructive'
      });
    }
  };

  const openAwardDialog = (badge: AchievementBadge) => {
    setSelectedBadge(badge);
    setSelectedUserId('');
    setShowAwardDialog(true);
  };

  const openBulkAwardDialog = (badge: AchievementBadge) => {
    setSelectedBadge(badge);
    setBulkCriteria('all');
    setBulkCriteriaValue(1);
    setEligibleUsers([]);
    setSelectedUserIds(new Set());
    setShowBulkAwardDialog(true);
  };

  const fetchEligibleUsers = async () => {
    if (!selectedBadge) return;

    setLoadingEligible(true);
    try {
      // Get all users with their stats
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, full_name, email');

      if (!profiles) return;

      // Get stats for all users
      const usersWithStats: UserWithStats[] = [];

      for (const profile of profiles) {
        const [
          { data: enrollments },
          { data: lessonProgress },
          { data: quizAttempts },
          { data: submissions },
          { data: existingBadge }
        ] = await Promise.all([
          supabase.from('course_enrollments').select('*').eq('user_id', profile.user_id),
          supabase.from('lesson_progress').select('*').eq('user_id', profile.user_id).eq('completed', true),
          supabase.from('quiz_attempts').select('*').eq('user_id', profile.user_id).eq('status', 'completed'),
          supabase.from('assignment_submissions').select('*, assignments(max_score)').eq('user_id', profile.user_id).not('score', 'is', null),
          supabase.from('user_badges').select('id').eq('user_id', profile.user_id).eq('badge_id', selectedBadge.id).single()
        ]);

        // Skip users who already have this badge
        if (existingBadge) continue;

        const coursesCompleted = (enrollments || []).filter(e => e.completed_at).length;
        const lessonsCompleted = (lessonProgress || []).length;
        const quizzesCompleted = (quizAttempts || []).length;
        const perfectQuizzes = (quizAttempts || []).filter(q => q.score === 100).length;

        const quizScores = (quizAttempts || []).map(q => q.score || 0);
        const avgQuizScore = quizScores.length > 0 ? quizScores.reduce((a, b) => a + b, 0) / quizScores.length : 0;

        const assignmentScores = (submissions || []).map(s => {
          const maxScore = (s.assignments as { max_score: number })?.max_score || 100;
          return ((s.score || 0) / maxScore) * 100;
        });
        const avgAssignmentScore = assignmentScores.length > 0 ? assignmentScores.reduce((a, b) => a + b, 0) / assignmentScores.length : 0;

        usersWithStats.push({
          ...profile,
          courses_completed: coursesCompleted,
          lessons_completed: lessonsCompleted,
          quizzes_completed: quizzesCompleted,
          perfect_quizzes: perfectQuizzes,
          avg_quiz_score: avgQuizScore,
          avg_assignment_score: avgAssignmentScore
        });
      }

      // Filter based on criteria
      const filtered = usersWithStats.filter(user => {
        if (bulkCriteria === 'all') return true;
        
        switch (bulkCriteria) {
          case 'courses_completed':
            return user.courses_completed >= bulkCriteriaValue;
          case 'lessons_completed':
            return user.lessons_completed >= bulkCriteriaValue;
          case 'quizzes_completed':
            return user.quizzes_completed >= bulkCriteriaValue;
          case 'perfect_quizzes':
            return user.perfect_quizzes >= bulkCriteriaValue;
          case 'quiz_avg_score':
            return user.avg_quiz_score >= bulkCriteriaValue;
          case 'assignment_avg_score':
            return user.avg_assignment_score >= bulkCriteriaValue;
          default:
            return true;
        }
      });

      setEligibleUsers(filtered);
      setSelectedUserIds(new Set(filtered.map(u => u.user_id)));
    } catch (error) {
      console.error('Error fetching eligible users:', error);
    } finally {
      setLoadingEligible(false);
    }
  };

  const toggleUserSelection = (userId: string) => {
    const newSelected = new Set(selectedUserIds);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUserIds(newSelected);
  };

  const toggleAllSelection = () => {
    if (selectedUserIds.size === eligibleUsers.length) {
      setSelectedUserIds(new Set());
    } else {
      setSelectedUserIds(new Set(eligibleUsers.map(u => u.user_id)));
    }
  };

  const handleAwardBadge = async () => {
    if (!selectedBadge || !selectedUserId) {
      toast({
        title: 'Validation Error',
        description: 'Please select a student.',
        variant: 'destructive'
      });
      return;
    }

    setSaving(true);

    try {
      // Check if user already has this badge
      const { data: existing } = await supabase
        .from('user_badges')
        .select('id')
        .eq('user_id', selectedUserId)
        .eq('badge_id', selectedBadge.id)
        .single();

      if (existing) {
        toast({
          title: 'Already Awarded',
          description: 'This student already has this badge.',
          variant: 'destructive'
        });
        return;
      }

      // Award the badge
      const { error } = await supabase
        .from('user_badges')
        .insert({
          user_id: selectedUserId,
          badge_id: selectedBadge.id
        });

      if (error) throw error;

      const selectedUser = users.find(u => u.user_id === selectedUserId);
      toast({
        title: 'Badge Awarded! 🎉',
        description: `${selectedBadge.name} has been awarded to ${selectedUser?.full_name || selectedUser?.email}.`
      });

      setShowAwardDialog(false);
    } catch (error) {
      console.error('Error awarding badge:', error);
      toast({
        title: 'Error',
        description: 'Failed to award badge.',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleBulkAwardBadges = async () => {
    if (!selectedBadge || selectedUserIds.size === 0) {
      toast({
        title: 'Validation Error',
        description: 'Please select at least one student.',
        variant: 'destructive'
      });
      return;
    }

    setSaving(true);

    try {
      const userIdsArray = Array.from(selectedUserIds);
      const inserts = userIdsArray.map(userId => ({
        user_id: userId,
        badge_id: selectedBadge.id
      }));

      const { error } = await supabase
        .from('user_badges')
        .insert(inserts);

      if (error) throw error;

      toast({
        title: 'Badges Awarded! 🎉',
        description: `${selectedBadge.name} has been awarded to ${userIdsArray.length} students.`
      });

      setShowBulkAwardDialog(false);
    } catch (error) {
      console.error('Error bulk awarding badges:', error);
      toast({
        title: 'Error',
        description: 'Failed to award badges.',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  const filteredBadges = badges.filter(b =>
    b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <TooltipProvider>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Award className="h-6 w-6 text-primary" />
            Badge Management
          </h2>
          <p className="text-muted-foreground">Create, edit, and award achievement badges</p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Create Badge
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search badges..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Badges Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Badges ({badges.length})</CardTitle>
          <CardDescription>Manage achievement badges for students</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Badge</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Rarity</TableHead>
                <TableHead>Requirement</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBadges.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No badges found
                  </TableCell>
                </TableRow>
              ) : (
                filteredBadges.map((badge) => {
                  const rarity = badgeRarity[badge.id];
                  const rarityStyle = rarity ? getRarityStyles(rarity.rarity) : getRarityStyles('legendary');
                  
                  return (
                    <TableRow key={badge.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{badge.icon}</span>
                          <div>
                            <p className="font-medium">{badge.name}</p>
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {badge.description}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {badge.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Tooltip>
                          <TooltipTrigger>
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${rarityStyle.bg} ${rarityStyle.text}`}>
                                {rarity?.rarity || 'legendary'}
                              </span>
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {rarity?.count || 0}
                              </span>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            <div className="text-center">
                              <p>{rarity?.count || 0} student{(rarity?.count || 0) !== 1 ? 's' : ''} earned this</p>
                              <p className="text-xs text-muted-foreground">
                                {(rarity?.percentage || 0).toFixed(1)}% of {totalUsers} users
                              </p>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {REQUIREMENT_TYPES.find(r => r.value === badge.requirement_type)?.label || badge.requirement_type}
                          {badge.requirement_type !== 'manual' && ` ≥ ${badge.requirement_value}`}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openAwardDialog(badge)}
                          >
                            <Gift className="h-4 w-4 mr-1" />
                            Award
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openBulkAwardDialog(badge)}
                          >
                            <UsersRound className="h-4 w-4 mr-1" />
                            Bulk
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(badge)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDeleteBadge(badge)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create/Edit Badge Dialog */}
      <Dialog open={showBadgeDialog} onOpenChange={setShowBadgeDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingBadge ? 'Edit Badge' : 'Create New Badge'}
            </DialogTitle>
            <DialogDescription>
              {editingBadge ? 'Update the badge details below.' : 'Fill in the details to create a new achievement badge.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Icon</Label>
              <div className="flex flex-wrap gap-2">
                {BADGE_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon })}
                    className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center text-xl transition-colors ${
                      formData.icon === icon
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., First Steps"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="What does this badge represent?"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(v) => setFormData({ ...formData, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat} className="capitalize">
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Requirement Type</Label>
                <Select
                  value={formData.requirement_type}
                  onValueChange={(v) => setFormData({ ...formData, requirement_type: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {REQUIREMENT_TYPES.map((req) => (
                      <SelectItem key={req.value} value={req.value}>
                        {req.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {formData.requirement_type !== 'manual' && (
              <div className="space-y-2">
                <Label htmlFor="requirement_value">
                  Requirement Value
                  {formData.requirement_type.includes('score') ? ' (%)' : ''}
                </Label>
                <Input
                  id="requirement_value"
                  type="number"
                  min={1}
                  value={formData.requirement_value}
                  onChange={(e) => setFormData({ ...formData, requirement_value: parseInt(e.target.value) || 1 })}
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBadgeDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveBadge} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingBadge ? 'Update Badge' : 'Create Badge'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Award Badge Dialog */}
      <Dialog open={showAwardDialog} onOpenChange={setShowAwardDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-primary" />
              Award Badge
            </DialogTitle>
            <DialogDescription>
              Award "{selectedBadge?.name}" to a student
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-4">
            {selectedBadge && (
              <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                <span className="text-3xl">{selectedBadge.icon}</span>
                <div>
                  <p className="font-semibold">{selectedBadge.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedBadge.description}</p>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>Select Student</Label>
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a student..." />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.user_id} value={user.user_id}>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        {user.full_name || user.email}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAwardDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAwardBadge} disabled={saving || !selectedUserId}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Award Badge
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Award Badge Dialog */}
      <Dialog open={showBulkAwardDialog} onOpenChange={setShowBulkAwardDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UsersRound className="h-5 w-5 text-primary" />
              Bulk Award Badge
            </DialogTitle>
            <DialogDescription>
              Award "{selectedBadge?.name}" to multiple students at once
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-4 flex-1 overflow-hidden flex flex-col">
            {selectedBadge && (
              <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                <span className="text-3xl">{selectedBadge.icon}</span>
                <div>
                  <p className="font-semibold">{selectedBadge.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedBadge.description}</p>
                </div>
              </div>
            )}

            {/* Criteria Selection */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Filter Criteria
                </Label>
                <Select value={bulkCriteria} onValueChange={setBulkCriteria}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BULK_CRITERIA.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {bulkCriteria !== 'all' && (
                <div className="space-y-2">
                  <Label>Minimum Value</Label>
                  <Input
                    type="number"
                    min={1}
                    value={bulkCriteriaValue}
                    onChange={(e) => setBulkCriteriaValue(parseInt(e.target.value) || 1)}
                  />
                </div>
              )}
            </div>

            <Button 
              variant="secondary" 
              onClick={fetchEligibleUsers}
              disabled={loadingEligible}
            >
              {loadingEligible ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Finding Eligible Students...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Find Eligible Students
                </>
              )}
            </Button>

            {/* Eligible Users List */}
            {eligibleUsers.length > 0 && (
              <div className="flex-1 overflow-hidden flex flex-col border rounded-lg">
                <div className="p-3 bg-muted/50 border-b flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      checked={selectedUserIds.size === eligibleUsers.length && eligibleUsers.length > 0}
                      onCheckedChange={toggleAllSelection}
                    />
                    <span className="text-sm font-medium">
                      {selectedUserIds.size} of {eligibleUsers.length} selected
                    </span>
                  </div>
                </div>
                <div className="flex-1 overflow-auto p-2 space-y-1">
                  {eligibleUsers.map((user) => (
                    <div 
                      key={user.user_id}
                      className="flex items-center gap-3 p-2 rounded hover:bg-muted/50 cursor-pointer"
                      onClick={() => toggleUserSelection(user.user_id)}
                    >
                      <Checkbox 
                        checked={selectedUserIds.has(user.user_id)}
                        onCheckedChange={() => toggleUserSelection(user.user_id)}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{user.full_name || user.email}</p>
                        <p className="text-xs text-muted-foreground">
                          {user.courses_completed} courses • {user.quizzes_completed} quizzes • {Math.round(user.avg_quiz_score)}% avg
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {eligibleUsers.length === 0 && !loadingEligible && (
              <div className="text-center py-8 text-muted-foreground border rounded-lg">
                <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Click "Find Eligible Students" to see matching students</p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBulkAwardDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleBulkAwardBadges} 
              disabled={saving || selectedUserIds.size === 0}
            >
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Award to {selectedUserIds.size} Students
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}
