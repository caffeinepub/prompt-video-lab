import { Share2 } from 'lucide-react';
import { SiFacebook, SiX, SiLinkedin, SiInstagram, SiTiktok } from 'react-icons/si';
import type { GeneratedVideo } from '../../hooks/useSimulatedVideoGenerator';
import { toast } from 'sonner';

interface SharePanelProps {
  video: GeneratedVideo;
}

export default function SharePanel({ video }: SharePanelProps) {
  const canShare = typeof navigator !== 'undefined' && navigator.share;

  const handleWebShare = async () => {
    if (!canShare) return;

    try {
      const file = new File([video.blob], `prompt-video-${video.id}.webm`, {
        type: 'video/webm',
      });

      await navigator.share({
        title: 'Check out my AI-generated video!',
        text: video.prompt,
        files: [file],
      });
      
      toast.success('Shared successfully!');
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Share error:', error);
        toast.error('Failed to share video');
      }
    }
  };

  const shareLinks = [
    {
      name: 'X (Twitter)',
      icon: SiX,
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out my AI-generated video: "${video.prompt}"`)}`,
      color: 'hover:bg-black hover:text-white',
    },
    {
      name: 'Facebook',
      icon: SiFacebook,
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`,
      color: 'hover:bg-[#1877F2] hover:text-white',
    },
    {
      name: 'LinkedIn',
      icon: SiLinkedin,
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
      color: 'hover:bg-[#0A66C2] hover:text-white',
    },
  ];

  const manualPlatforms = [
    { name: 'Instagram', icon: SiInstagram },
    { name: 'TikTok', icon: SiTiktok },
  ];

  return (
    <div className="space-y-4">
      {canShare && (
        <button
          onClick={handleWebShare}
          className="inline-flex items-center justify-center rounded-full text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring border border-input bg-background hover:bg-accent hover:text-accent-foreground h-12 px-6"
        >
          <Share2 className="w-5 h-5 mr-2" />
          Share Video
        </button>
      )}

      <div className="bg-card border rounded-xl p-4 space-y-3">
        <p className="text-sm font-medium">Share to social media:</p>
        
        <div className="flex flex-wrap gap-2">
          {shareLinks.map((platform) => (
            <a
              key={platform.name}
              href={platform.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${platform.color}`}
              title={`Share on ${platform.name}`}
            >
              <platform.icon className="w-4 h-4" />
              <span className="text-sm">{platform.name}</span>
            </a>
          ))}
        </div>

        <div className="pt-2 border-t space-y-2">
          <p className="text-xs text-muted-foreground">
            For {manualPlatforms.map(p => p.name).join(' and ')}:
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>1. Download the video</span>
            <span>→</span>
            <span>2. Upload manually to the platform</span>
          </div>
        </div>
      </div>
    </div>
  );
}
