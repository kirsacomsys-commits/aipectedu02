import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { 
  MessageSquare, Plus, Pin, CheckCircle, Clock, Send, 
  ThumbsUp, User, Search, ArrowLeft
} from 'lucide-react';
import { format } from 'date-fns';

interface Discussion {
  id: string;
  course_id: string;
  user_id: string;
  title: string;
  content: string;
  is_pinned: boolean;
  is_resolved: boolean;
  created_at: string;
  updated_at: string;
  author_name?: string;
  reply_count?: number;
}

interface Reply {
  id: string;
  discussion_id: string;
  user_id: string;
  content: string;
  is_answer: boolean;
  created_at: string;
  author_name?: string;
}

const DiscussionForum = () => {
  const { courseId } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [selectedDiscussion, setSelectedDiscussion] = useState<Discussion | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [newDiscussion, setNewDiscussion] = useState({ title: '', content: '' });
  const [newReply, setNewReply] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (courseId) {
      fetchDiscussions();
    }
  }, [courseId]);

  const fetchDiscussions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('discussions')
        .select('*')
        .eq('course_id', courseId)
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch author names
      const userIds = [...new Set(data?.map(d => d.user_id) || [])];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, full_name')
        .in('user_id', userIds);

      const profileMap = new Map(profiles?.map(p => [p.user_id, p.full_name]) || []);

      setDiscussions(data?.map(d => ({
        ...d,
        author_name: profileMap.get(d.user_id) || 'Unknown User'
      })) || []);
    } catch (error) {
      console.error('Error fetching discussions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReplies = async (discussionId: string) => {
    try {
      const { data, error } = await supabase
        .from('discussion_replies')
        .select('*')
        .eq('discussion_id', discussionId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const userIds = [...new Set(data?.map(r => r.user_id) || [])];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, full_name')
        .in('user_id', userIds);

      const profileMap = new Map(profiles?.map(p => [p.user_id, p.full_name]) || []);

      setReplies(data?.map(r => ({
        ...r,
        author_name: profileMap.get(r.user_id) || 'Unknown User'
      })) || []);
    } catch (error) {
      console.error('Error fetching replies:', error);
    }
  };

  const handleCreateDiscussion = async () => {
    if (!user || !courseId || !newDiscussion.title.trim() || !newDiscussion.content.trim()) return;

    try {
      const { error } = await supabase
        .from('discussions')
        .insert({
          course_id: courseId,
          user_id: user.id,
          title: newDiscussion.title,
          content: newDiscussion.content
        });

      if (error) throw error;

      toast({ title: 'Discussion created successfully!' });
      setNewDiscussion({ title: '', content: '' });
      setDialogOpen(false);
      fetchDiscussions();
    } catch (error: any) {
      toast({ title: 'Error creating discussion', description: error.message, variant: 'destructive' });
    }
  };

  const handleReply = async () => {
    if (!user || !selectedDiscussion || !newReply.trim()) return;

    try {
      const { error } = await supabase
        .from('discussion_replies')
        .insert({
          discussion_id: selectedDiscussion.id,
          user_id: user.id,
          content: newReply
        });

      if (error) throw error;

      toast({ title: 'Reply posted!' });
      setNewReply('');
      fetchReplies(selectedDiscussion.id);
    } catch (error: any) {
      toast({ title: 'Error posting reply', description: error.message, variant: 'destructive' });
    }
  };

  const toggleResolved = async (discussion: Discussion) => {
    try {
      const { error } = await supabase
        .from('discussions')
        .update({ is_resolved: !discussion.is_resolved })
        .eq('id', discussion.id);

      if (error) throw error;
      fetchDiscussions();
    } catch (error) {
      console.error('Error updating discussion:', error);
    }
  };

  const filteredDiscussions = discussions.filter(d =>
    d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (selectedDiscussion) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => setSelectedDiscussion(null)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Discussions
        </Button>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {selectedDiscussion.is_pinned && <Badge variant="secondary"><Pin className="h-3 w-3 mr-1" />Pinned</Badge>}
                  {selectedDiscussion.is_resolved && <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Resolved</Badge>}
                </div>
                <CardTitle>{selectedDiscussion.title}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-2">
                  <User className="h-4 w-4" />
                  {selectedDiscussion.author_name}
                  <span>•</span>
                  <Clock className="h-4 w-4" />
                  {format(new Date(selectedDiscussion.created_at), 'MMM d, yyyy h:mm a')}
                </CardDescription>
              </div>
              {user?.id === selectedDiscussion.user_id && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleResolved(selectedDiscussion)}
                >
                  {selectedDiscussion.is_resolved ? 'Mark Unresolved' : 'Mark Resolved'}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-foreground whitespace-pre-wrap">{selectedDiscussion.content}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Replies ({replies.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {replies.map(reply => (
              <div key={reply.id} className="flex gap-3 p-4 rounded-lg bg-muted/50">
                <Avatar>
                  <AvatarFallback>{reply.author_name?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{reply.author_name}</span>
                    {reply.is_answer && <Badge className="bg-green-500">Best Answer</Badge>}
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(reply.created_at), 'MMM d, yyyy h:mm a')}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{reply.content}</p>
                </div>
              </div>
            ))}

            <div className="flex gap-2 mt-4">
              <Textarea
                placeholder="Write a reply..."
                value={newReply}
                onChange={(e) => setNewReply(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleReply} disabled={!newReply.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search discussions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Discussion
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Start a New Discussion</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  placeholder="What's your question?"
                  value={newDiscussion.title}
                  onChange={(e) => setNewDiscussion({ ...newDiscussion, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Content</Label>
                <Textarea
                  placeholder="Provide more details..."
                  rows={5}
                  value={newDiscussion.content}
                  onChange={(e) => setNewDiscussion({ ...newDiscussion, content: e.target.value })}
                />
              </div>
              <Button onClick={handleCreateDiscussion} className="w-full">
                Create Discussion
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading discussions...</div>
      ) : filteredDiscussions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">No discussions yet</h3>
            <p className="text-muted-foreground mb-4">Be the first to start a discussion!</p>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Start Discussion
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredDiscussions.map(discussion => (
            <Card 
              key={discussion.id} 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => {
                setSelectedDiscussion(discussion);
                fetchReplies(discussion.id);
              }}
            >
              <CardContent className="py-4">
                <div className="flex items-start gap-4">
                  <Avatar>
                    <AvatarFallback>{discussion.author_name?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      {discussion.is_pinned && <Badge variant="secondary" className="text-xs"><Pin className="h-3 w-3" /></Badge>}
                      {discussion.is_resolved && <Badge className="bg-green-500 text-xs"><CheckCircle className="h-3 w-3" /></Badge>}
                      <h3 className="font-semibold truncate">{discussion.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{discussion.content}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{discussion.author_name}</span>
                      <span>{format(new Date(discussion.created_at), 'MMM d, yyyy')}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default DiscussionForum;
