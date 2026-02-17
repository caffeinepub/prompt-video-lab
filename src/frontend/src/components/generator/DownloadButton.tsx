import { Download } from 'lucide-react';
import type { GeneratedVideo } from '../../hooks/useSimulatedVideoGenerator';
import { toast } from 'sonner';

interface DownloadButtonProps {
  video: GeneratedVideo;
}

export default function DownloadButton({ video }: DownloadButtonProps) {
  const handleDownload = () => {
    try {
      const a = document.createElement('a');
      a.href = video.url;
      a.download = `prompt-video-${video.id}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success('Video downloaded successfully!');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download video');
    }
  };

  return (
    <button
      onClick={handleDownload}
      className="inline-flex items-center justify-center rounded-full text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-6 shadow-lg hover:shadow-coral-glow"
    >
      <Download className="w-5 h-5 mr-2" />
      Download Video
    </button>
  );
}
