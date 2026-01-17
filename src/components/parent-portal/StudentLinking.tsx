import { useState } from 'react';
import {
  Users,
  UserPlus,
  Check,
  X,
  Mail,
  Loader2,
  Link2,
  Key,
  Copy,
  Clock,
  RefreshCw,
  Trash2,
  History,
  Timer,
  Hash,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useStudentParentLink } from '@/hooks/useStudentParentLink';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export function StudentLinking() {
  const { userRole } = useAuth();
  const { toast } = useToast();
  const { 
    links, 
    pendingRequests, 
    activeLinkCode,
    linkCodeHistory,
    loading, 
    requestLink, 
    respondToRequest,
    generateLinkCode,
    useLinkCode,
    revokeLinkCode,
    extendLinkCode,
  } = useStudentParentLink();
  const [studentEmail, setStudentEmail] = useState('');
  const [linkCode, setLinkCode] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [generatingCode, setGeneratingCode] = useState(false);
  const [selectedExpiration, setSelectedExpiration] = useState('24');
  const [selectedMaxUses, setSelectedMaxUses] = useState('unlimited');
  const [extendingCode, setExtendingCode] = useState(false);
  const [selectedExtension, setSelectedExtension] = useState('24');

  const handleRequestLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentEmail.trim()) return;

    setSubmitting(true);
    const result = await requestLink(studentEmail);
    setSubmitting(false);

    if (!result.error) {
      setStudentEmail('');
      setDialogOpen(false);
    }
  };

  const handleUseLinkCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkCode.trim()) return;

    setSubmitting(true);
    const result = await useLinkCode(linkCode);
    setSubmitting(false);

    if (!result.error) {
      setLinkCode('');
      setDialogOpen(false);
    }
  };

  const handleGenerateCode = async () => {
    setGeneratingCode(true);
    const maxUses = selectedMaxUses === 'unlimited' ? null : parseInt(selectedMaxUses);
    const emailToSend = parentEmail.trim() || undefined;
    await generateLinkCode(parseInt(selectedExpiration), maxUses, emailToSend);
    setParentEmail('');
    setGeneratingCode(false);
  };

  const handleExtendCode = async () => {
    setExtendingCode(true);
    await extendLinkCode(parseInt(selectedExtension));
    setExtendingCode(false);
  };

  const handleCopyCode = () => {
    if (activeLinkCode) {
      navigator.clipboard.writeText(activeLinkCode.code);
      toast({
        title: 'Copied!',
        description: 'Link code copied to clipboard',
      });
    }
  };

  const handleRespond = async (linkId: string, approve: boolean) => {
    await respondToRequest(linkId, approve);
  };

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">
            {userRole === 'parent' ? 'Linked Students' : 'Parent Links'}
          </h3>
          <p className="text-sm text-muted-foreground">
            {userRole === 'parent'
              ? 'Manage connections with your children\'s accounts'
              : 'Manage parent access to your progress'
            }
          </p>
        </div>

        {userRole === 'parent' && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="gradient">
                <UserPlus className="w-4 h-4 mr-2" />
                Link Student
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Link to Student Account</DialogTitle>
                <DialogDescription>
                  Use a link code from your child or enter their email address.
                </DialogDescription>
              </DialogHeader>
              <Tabs defaultValue="code" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="code">
                    <Key className="w-4 h-4 mr-2" />
                    Use Code
                  </TabsTrigger>
                  <TabsTrigger value="email">
                    <Mail className="w-4 h-4 mr-2" />
                    By Email
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="code" className="space-y-4 mt-4">
                  <p className="text-sm text-muted-foreground">
                    Ask your child to generate a link code from their account and enter it below.
                  </p>
                  <form onSubmit={handleUseLinkCode} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="linkCode">Link Code</Label>
                      <Input
                        id="linkCode"
                        type="text"
                        placeholder="Enter 6-character code"
                        value={linkCode}
                        onChange={(e) => setLinkCode(e.target.value.toUpperCase())}
                        maxLength={6}
                        className="text-center text-2xl font-mono tracking-widest uppercase"
                        required
                      />
                    </div>
                    <Button type="submit" disabled={submitting || linkCode.length !== 6} className="w-full">
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Linking...
                        </>
                      ) : (
                        <>
                          <Link2 className="w-4 h-4 mr-2" />
                          Link Account
                        </>
                      )}
                    </Button>
                  </form>
                </TabsContent>
                <TabsContent value="email" className="space-y-4 mt-4">
                  <p className="text-sm text-muted-foreground">
                    Enter your child's email to send a link request. They will need to approve it.
                  </p>
                  <form onSubmit={handleRequestLink} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="studentEmail">Student Email</Label>
                      <Input
                        id="studentEmail"
                        type="email"
                        placeholder="student@example.com"
                        value={studentEmail}
                        onChange={(e) => setStudentEmail(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" disabled={submitting} className="w-full">
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Sending Request...
                        </>
                      ) : (
                        <>
                          <Mail className="w-4 h-4 mr-2" />
                          Send Link Request
                        </>
                      )}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Link Code Section (for students) */}
      {userRole === 'student' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Key className="w-4 h-4" />
              Link Code
            </CardTitle>
            <CardDescription>
              Generate a code to share with your parent for instant linking
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activeLinkCode ? (
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-4 p-6 rounded-lg bg-primary/5 border-2 border-dashed border-primary/20">
                  <div className="text-center">
                    <p className="text-4xl font-mono font-bold tracking-widest text-primary">
                      {activeLinkCode.code}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-4 mt-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>Expires in {getTimeRemaining(activeLinkCode.expires_at)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Hash className="w-4 h-4" />
                        <span>
                          {activeLinkCode.max_uses 
                            ? `${activeLinkCode.use_count}/${activeLinkCode.max_uses} uses`
                            : 'Unlimited uses'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={handleCopyCode}>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Code
                  </Button>
                  <Button variant="outline" onClick={handleGenerateCode} disabled={generatingCode}>
                    <RefreshCw className={`w-4 h-4 mr-2 ${generatingCode ? 'animate-spin' : ''}`} />
                    New Code
                  </Button>
                  <Button variant="ghost" size="icon" onClick={revokeLinkCode}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-3 justify-center pt-2 border-t">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="extension" className="text-sm whitespace-nowrap">Extend by:</Label>
                    <Select value={selectedExtension} onValueChange={setSelectedExtension}>
                      <SelectTrigger id="extension" className="w-[140px]">
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 hour</SelectItem>
                        <SelectItem value="24">24 hours</SelectItem>
                        <SelectItem value="168">7 days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button variant="secondary" onClick={handleExtendCode} disabled={extendingCode}>
                    {extendingCode ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Extending...
                      </>
                    ) : (
                      <>
                        <Timer className="w-4 h-4 mr-2" />
                        Extend Time
                      </>
                    )}
                  </Button>
                </div>
                <p className="text-xs text-center text-muted-foreground">
                  Share this code with your parent. They can use it to link their account instantly.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground text-center">
                  Generate a link code to share with your parent for instant account linking
                </p>
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row items-center gap-3 justify-center">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="expiration" className="text-sm whitespace-nowrap">Expires in:</Label>
                      <Select value={selectedExpiration} onValueChange={setSelectedExpiration}>
                        <SelectTrigger id="expiration" className="w-[140px]">
                          <SelectValue placeholder="Select time" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 hour</SelectItem>
                          <SelectItem value="24">24 hours</SelectItem>
                          <SelectItem value="168">7 days</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label htmlFor="maxUses" className="text-sm whitespace-nowrap">Max uses:</Label>
                      <Select value={selectedMaxUses} onValueChange={setSelectedMaxUses}>
                        <SelectTrigger id="maxUses" className="w-[140px]">
                          <SelectValue placeholder="Select limit" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 use</SelectItem>
                          <SelectItem value="2">2 uses</SelectItem>
                          <SelectItem value="5">5 uses</SelectItem>
                          <SelectItem value="unlimited">Unlimited</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex items-center gap-2 w-full max-w-sm">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <Input
                        type="email"
                        placeholder="Parent's email (optional)"
                        value={parentEmail}
                        onChange={(e) => setParentEmail(e.target.value)}
                        className="flex-1"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Enter an email to automatically send the code to your parent
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <Button onClick={handleGenerateCode} disabled={generatingCode}>
                      {generatingCode ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Key className="w-4 h-4 mr-2" />
                          Generate Code
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Link Code History (for students) */}
      {userRole === 'student' && linkCodeHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <History className="w-4 h-4" />
              Link Code History
            </CardTitle>
            <CardDescription>
              Codes that have been used by parents
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {linkCodeHistory.map((code) => (
              <div
                key={code.id}
                className="flex items-center justify-between p-4 rounded-lg border bg-muted/30"
              >
              <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
                    <Check className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-medium">{code.code}</span>
                      <Badge variant="secondary" className="text-xs">Used</Badge>
                      {code.sent_to_email && (
                        <Badge variant="outline" className="text-xs flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          Sent
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {code.sent_to_email && (
                        <span className="mr-2">Sent to: {code.sent_to_email}</span>
                      )}
                      {code.used_by_profile?.full_name || code.used_by_profile?.email || 'Parent'}
                    </p>
                  </div>
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  <p>{code.used_at && formatDate(code.used_at)}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Pending Requests (for students) */}
      {userRole === 'student' && pendingRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Link2 className="w-4 h-4" />
              Pending Link Requests
            </CardTitle>
            <CardDescription>
              Parents requesting access to view your progress
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingRequests.map((request) => (
              <div
                key={request.id}
                className="flex items-center justify-between p-4 rounded-lg border bg-muted/30"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">
                      {request.parent_profile?.full_name || 'Parent'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {request.parent_profile?.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRespond(request.id, false)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleRespond(request.id, true)}
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Pending Requests (for parents) */}
      {userRole === 'parent' && pendingRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pending Requests</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingRequests.map((request) => (
              <div
                key={request.id}
                className="flex items-center justify-between p-4 rounded-lg border bg-muted/30"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-warning" />
                  </div>
                  <div>
                    <p className="font-medium">
                      {request.student_profile?.full_name || 'Student'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {request.student_profile?.email}
                    </p>
                  </div>
                </div>
                <Badge variant="secondary">Awaiting Approval</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Active Links */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Check className="w-4 h-4 text-success" />
            {userRole === 'parent' ? 'Connected Students' : 'Connected Parents'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {links.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No active connections yet</p>
              {userRole === 'parent' && (
                <p className="text-sm mt-1">
                  Click "Link Student" to connect with your child's account
                </p>
              )}
              {userRole === 'student' && (
                <p className="text-sm mt-1">
                  Generate a link code above to share with your parent
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {links.map((link) => {
                const profile = userRole === 'parent' 
                  ? link.student_profile 
                  : link.parent_profile;

                return (
                  <div
                    key={link.id}
                    className="flex items-center justify-between p-4 rounded-lg border"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
                        <Users className="w-5 h-5 text-success" />
                      </div>
                      <div>
                        <p className="font-medium">
                          {profile?.full_name || (userRole === 'parent' ? 'Student' : 'Parent')}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {profile?.email}
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-success/10 text-success border-success/20">
                      Connected
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
