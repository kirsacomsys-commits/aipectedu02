import { useState } from 'react';
import {
  Users,
  UserPlus,
  Check,
  X,
  Mail,
  Loader2,
  Link2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useStudentParentLink } from '@/hooks/useStudentParentLink';
import { useAuth } from '@/contexts/AuthContext';

export function StudentLinking() {
  const { userRole } = useAuth();
  const { links, pendingRequests, loading, requestLink, respondToRequest } = useStudentParentLink();
  const [studentEmail, setStudentEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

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

  const handleRespond = async (linkId: string, approve: boolean) => {
    await respondToRequest(linkId, approve);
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
                  Enter your child's email address to send a link request.
                  They will need to approve it.
                </DialogDescription>
              </DialogHeader>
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
            </DialogContent>
          </Dialog>
        )}
      </div>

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
