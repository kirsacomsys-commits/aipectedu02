import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Share2, 
  Twitter, 
  Linkedin, 
  Facebook, 
  Link2, 
  Download,
  CheckCircle,
  Loader2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface BadgeShareCardProps {
  badge: {
    name: string;
    description: string | null;
    icon: string;
    category: string;
  };
  earnedAt: string;
  studentName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BadgeShareCard({ 
  badge, 
  earnedAt, 
  studentName = 'A Student',
  open, 
  onOpenChange 
}: BadgeShareCardProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const shareText = `🏅 I just earned the "${badge.name}" badge! ${badge.description || ''} #Achievement #Learning`;
  const shareUrl = window.location.origin + '/lms/achievements';

  const handleTwitterShare = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank', 'width=550,height=450');
  };

  const handleLinkedInShare = () => {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank', 'width=550,height=450');
  };

  const handleFacebookShare = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank', 'width=550,height=450');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({
        title: 'Link Copied!',
        description: 'Achievement link copied to clipboard.'
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: 'Failed to copy',
        description: 'Please copy the link manually.',
        variant: 'destructive'
      });
    }
  };

  const handleDownloadCard = async () => {
    if (!cardRef.current) return;
    
    setDownloading(true);
    try {
      // Create a canvas from the card
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: null,
        scale: 2,
        useCORS: true
      });
      
      // Download as image
      const link = document.createElement('a');
      link.download = `${badge.name.replace(/\s+/g, '-').toLowerCase()}-badge.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      
      toast({
        title: 'Card Downloaded!',
        description: 'Your achievement card has been saved.'
      });
    } catch (error) {
      console.error('Error downloading card:', error);
      toast({
        title: 'Download Failed',
        description: 'Could not generate the image. Try again.',
        variant: 'destructive'
      });
    } finally {
      setDownloading(false);
    }
  };

  const getCategoryGradient = (category: string) => {
    const gradients: Record<string, string> = {
      completion: 'from-emerald-500 to-teal-600',
      excellence: 'from-amber-400 to-orange-500',
      consistency: 'from-blue-500 to-indigo-600',
      special: 'from-purple-500 to-pink-500',
      milestone: 'from-rose-500 to-red-600'
    };
    return gradients[category] || 'from-primary to-primary/80';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share Achievement
          </DialogTitle>
          <DialogDescription>
            Share your badge on social media or download an achievement card
          </DialogDescription>
        </DialogHeader>

        {/* Achievement Card Preview */}
        <div 
          ref={cardRef}
          className={`relative p-6 rounded-xl bg-gradient-to-br ${getCategoryGradient(badge.category)} text-white overflow-hidden`}
        >
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative z-10">
            <div className="text-center mb-4">
              <span className="text-6xl drop-shadow-lg">{badge.icon}</span>
            </div>
            <h3 className="text-xl font-bold text-center mb-2">{badge.name}</h3>
            <p className="text-sm text-white/90 text-center mb-4 line-clamp-2">
              {badge.description}
            </p>
            <div className="border-t border-white/20 pt-4">
              <p className="text-xs text-white/80 text-center">
                Earned by <strong>{studentName}</strong>
              </p>
              <p className="text-xs text-white/70 text-center">
                {format(new Date(earnedAt), 'MMMM d, yyyy')}
              </p>
            </div>
          </div>
        </div>

        {/* Share Buttons */}
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex flex-col items-center gap-1 h-auto py-3"
              onClick={handleTwitterShare}
            >
              <Twitter className="h-5 w-5 text-[#1DA1F2]" />
              <span className="text-xs">Twitter</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex flex-col items-center gap-1 h-auto py-3"
              onClick={handleLinkedInShare}
            >
              <Linkedin className="h-5 w-5 text-[#0A66C2]" />
              <span className="text-xs">LinkedIn</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex flex-col items-center gap-1 h-auto py-3"
              onClick={handleFacebookShare}
            >
              <Facebook className="h-5 w-5 text-[#1877F2]" />
              <span className="text-xs">Facebook</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex flex-col items-center gap-1 h-auto py-3"
              onClick={handleCopyLink}
            >
              {copied ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <Link2 className="h-5 w-5" />
              )}
              <span className="text-xs">{copied ? 'Copied!' : 'Copy'}</span>
            </Button>
          </div>

          <Button 
            className="w-full" 
            onClick={handleDownloadCard}
            disabled={downloading}
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            Download Achievement Card
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
