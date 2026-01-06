import { useState, useEffect, useCallback } from 'react';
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
  User, Search, ArrowLeft, Users, Wifi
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

interface TypingUser {
  id: string;
  name: string;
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
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<number>(0);
  const [isConnected, setIsConnected] = useState(false);
  const [userProfile, setUserProfile] = useState<{ full_name: string } | null>(null);

  // Fetch user profile
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('user_id', user.id)
        .single();
      setUserProfile(data);
    };
    fetchProfile();
  }, [user]);

  // Real-time presence for typing indicators and online users
  useEffect(() => {
    if (!courseId || !user || !userProfile) return;

    const channelName = `forum:${courseId}`;
    const channel = supabase.channel(channelName);

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const users = Object.values(state).flat();
        setOnlineUsers(users.length);
        
        // Filter typing users
        const typing = users
          .filter((u: any) => u.is_typing && u.user_id !== user.id)
          .map((u: any) => ({ id: u.user_id, name: u.user_name }));
        setTypingUsers(typing);
      })
      .on('presence', { event: 'join' }, ({ newPresences }) => {
        console.log('User joined:', newPresences);
      })
      .on('presence', { event: 'leave' }, ({ leftPresences }) => {
        console.log('User left:', leftPresences);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true);
          await channel.track({
            user_id: user.id,
            user_name: userProfile.full_name || 'Anonymous',
            is_typing: false,
            online_at: new Date().toISOString(),
          });
        }
      });

    return () => {
      supabase.removeChannel(channel);
      setIsConnected(false);
    };
  }, [courseId, user, userProfile]);

  // Real-time subscription for discussions
  useEffect(() => {
    if (!courseId) return;

    const channel = supabase
      .channel('discussions-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'discussions',
          filter: `course_id=eq.${courseId}`
        },
        async (payload) => {
          console.log('Discussion change:', payload);
          if (payload.eventType === 'INSERT') {
            const newDisc = payload.new as Discussion;
            // Fetch author name
            const { data: profile } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('user_id', newDisc.user_id)
              .single();
            
            setDiscussions(prev => [{
              ...newDisc,
              author_name: profile?.full_name || 'Unknown User'
            }, ...prev]);
            
            toast({ title: 'New discussion posted!', description: newDisc.title });
          } else if (payload.eventType === 'UPDATE') {
            setDiscussions(prev => prev.map(d => 
              d.id === payload.new.id ? { ...d, ...payload.new } : d
            ));
            // Update selected discussion if viewing it
            if (selectedDiscussion?.id === payload.new.id) {
              setSelectedDiscussion(prev => prev ? { ...prev, ...payload.new } : null);
            }
          } else if (payload.eventType === 'DELETE') {
            setDiscussions(prev => prev.filter(d => d.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [courseId, selectedDiscussion?.id, toast]);

  // Real-time subscription for replies
  useEffect(() => {
    if (!selectedDiscussion) return;

    const channel = supabase
      .channel('replies-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'discussion_replies',
          filter: `discussion_id=eq.${selectedDiscussion.id}`
        },
        async (payload) => {
          console.log('Reply change:', payload);
          if (payload.eventType === 'INSERT') {
            const newReplyData = payload.new as Reply;
            // Fetch author name
            const { data: profile } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('user_id', newReplyData.user_id)
              .single();
            
            setReplies(prev => [...prev, {
              ...newReplyData,
              author_name: profile?.full_name || 'Unknown User'
            }]);
          } else if (payload.eventType === 'UPDATE') {
            setReplies(prev => prev.map(r => 
              r.id === payload.new.id ? { ...r, ...payload.new } : r
            ));
          } else if (payload.eventType === 'DELETE') {
            setReplies(prev => prev.filter(r => r.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedDiscussion?.id]);

  // Typing indicator debounce
  const updateTypingStatus = useCallback(async (isTyping: boolean) => {
    if (!courseId || !user || !userProfile) return;

    const channel = supabase.channel(`forum:${courseId}`);
    await channel.track({
      user_id: user.id,
      user_name: userProfile.full_name || 'Anonymous',
      is_typing: isTyping,
      online_at: new Date().toISOString(),
    });
  }, [courseId, user, userProfile]);

  // Handle typing in reply textarea
  useEffect(() => {
    if (!newReply) {
      updateTypingStatus(false);
      return;
    }

    updateTypingStatus(true);
    const timeout = setTimeout(() => {
      updateTypingStatus(false);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [newReply, updateTypingStatus]);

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
      updateTypingStatus(false);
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
    } catch (error) {
      console.error('Error updating discussion:', error);
    }
  };

  const filteredDiscussions = discussions.filter(d =>
    d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Status bar component
  const StatusBar = () => (
    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
      <div className="flex items-center gap-2">
        <Wifi className={`h-4 w-4 ${isConnected ? 'text-green-500' : 'text-red-500'}`} />
        <span>{isConnected ? 'Live' : 'Connecting...'}</span>
      </div>
      <div className="flex items-center gap-2">
        <Users className="h-4 w-4" />
        <span>{onlineUsers} online</span>
      </div>
    </div>
  );

  // Typing indicator component
  const TypingIndicator = () => {
    if (typingUsers.length === 0) return null;

    const names = typingUsers.map(u => u.name);
    let text = '';
    if (names.length === 1) {
      text = `${names[0]} is typing...`;
    } else if (names.length === 2) {
      text = `${names[0]} and ${names[1]} are typing...`;
    } else {
      text = `${names[0]} and ${names.length - 1} others are typing...`;
    }

    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground animate-pulse">
        <div className="flex gap-1">
          <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
        <span>{text}</span>
      </div>
    );
  };

  if (selectedDiscussion) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => setSelectedDiscussion(null)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Discussions
          </Button>
          <StatusBar />
        </div>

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

            <TypingIndicator />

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
      <StatusBar />
      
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
