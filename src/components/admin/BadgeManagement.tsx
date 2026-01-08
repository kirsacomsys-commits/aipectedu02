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
import { useToast } from '@/hooks/use-toast';
import { 
  Award, 
  Plus, 
  Edit, 
  Trash2, 
  Gift, 
  Loader2,
  Search,
  Users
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

export default function BadgeManagement() {
  const [badges, setBadges] = useState<AchievementBadge[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Dialog states
  const [showBadgeDialog, setShowBadgeDialog] = useState(false);
  const [showAwardDialog, setShowAwardDialog] = useState(false);
  const [editingBadge, setEditingBadge] = useState<AchievementBadge | null>(null);
  const [selectedBadge, setSelectedBadge] = useState<AchievementBadge | null>(null);
  const [selectedUserId, setSelectedUserId] = useState('');
  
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
    <div className="space-y-6">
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
                <TableHead>Requirement</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBadges.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    No badges found
                  </TableCell>
                </TableRow>
              ) : (
                filteredBadges.map((badge) => (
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
                ))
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
    </div>
  );
}
