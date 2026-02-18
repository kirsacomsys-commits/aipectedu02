import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, Award, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

interface EarnedBadge {
  id: string;
  earned_at: string;
  badge: {
    id: string;
    name: string;
    description: string | null;
    icon: string;
    category: string;
  };
}

interface AllBadge {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  category: string;
  requirement_type: string;
  requirement_value: number;
}

export function StudentAchievementsBadges() {
  const { user } = useAuth();
  const [earned, setEarned] = useState<EarnedBadge[]>([]);
  const [allBadges, setAllBadges] = useState<AllBadge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const [earnedRes, allRes] = await Promise.all([
        supabase
          .from("user_badges")
          .select("id, earned_at, badge:achievement_badges(id, name, description, icon, category)")
          .eq("user_id", user.id)
          .order("earned_at", { ascending: false }),
        supabase.from("achievement_badges").select("*").order("category"),
      ]);
      setEarned((earnedRes.data as any) || []);
      setAllBadges(allRes.data || []);
      setLoading(false);
    };
    fetch();
  }, [user]);

  if (loading) return <Skeleton className="h-64 rounded-xl" />;

  const earnedIds = new Set(earned.map((e) => e.badge.id));
  const lockedBadges = allBadges.filter((b) => !earnedIds.has(b.id));

  const iconMap: Record<string, string> = {
    trophy: "🏆",
    star: "⭐",
    medal: "🏅",
    fire: "🔥",
    book: "📚",
    target: "🎯",
    rocket: "🚀",
    crown: "👑",
    gem: "💎",
    lightning: "⚡",
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <Trophy className="h-8 w-8 mx-auto text-accent mb-2" />
            <p className="text-2xl font-bold">{earned.length}</p>
            <p className="text-sm text-muted-foreground">Badges Earned</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <Star className="h-8 w-8 mx-auto text-warning mb-2" />
            <p className="text-2xl font-bold">{allBadges.length}</p>
            <p className="text-sm text-muted-foreground">Total Available</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <Award className="h-8 w-8 mx-auto text-info mb-2" />
            <p className="text-2xl font-bold">
              {allBadges.length > 0 ? Math.round((earned.length / allBadges.length) * 100) : 0}%
            </p>
            <p className="text-sm text-muted-foreground">Completion</p>
          </CardContent>
        </Card>
      </div>

      {/* Earned Badges */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Earned Badges</CardTitle>
        </CardHeader>
        <CardContent>
          {earned.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No badges earned yet. Keep learning!</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {earned.map((e) => (
                <div key={e.id} className="flex flex-col items-center text-center p-4 rounded-xl bg-accent/5 border border-accent/20">
                  <span className="text-3xl mb-2">{iconMap[e.badge.icon] || "🏅"}</span>
                  <p className="font-medium text-sm">{e.badge.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{e.badge.description}</p>
                  <Badge variant="secondary" className="mt-2 text-xs">
                    {format(new Date(e.earned_at), "MMM d, yyyy")}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Locked Badges */}
      {lockedBadges.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Locked Badges</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {lockedBadges.map((b) => (
                <div key={b.id} className="flex flex-col items-center text-center p-4 rounded-xl bg-muted/50 border border-border opacity-60">
                  <Lock className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="font-medium text-sm">{b.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{b.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
