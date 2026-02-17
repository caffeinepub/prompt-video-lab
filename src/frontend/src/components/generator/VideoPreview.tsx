import { useEffect, useRef } from 'react';
import { useAddVideoMetadata } from '../../hooks/useQueries';
import type { GeneratedVideo } from '../../hooks/useSimulatedVideoGenerator';
import { Clock, FileVideo } from 'lucide-react';

interface VideoPreviewProps {
  video: GeneratedVideo;
}

export default function VideoPreview({ video }: VideoPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const addVideoMetadata = useAddVideoMetadata();
  const hasSaved = useRef(false);

  useEffect(() => {
    if (video && !hasSaved.current) {
      addVideoMetadata.mutate({
        id: video.id,
        prompt: video.prompt,
      });
      hasSaved.current = true;
    }
  }, [video, addVideoMetadata]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
    }
  }, [video.url]);

  const fileSizeMB = (video.blob.size / (1024 * 1024)).toFixed(2);

  return (
    <div className="bg-card border rounded-2xl overflow-hidden shadow-lg">
      <div className="aspect-video bg-black">
        <video
          ref={videoRef}
          src={video.url}
          controls
          className="w-full h-full"
          autoPlay
          loop
        >
          Your browser does not support the video tag.
        </video>
      </div>
      
      <div className="p-6 space-y-4">
        <div>
          <h3 className="font-semibold text-lg mb-2">Your Prompt</h3>
          <p className="text-muted-foreground">{video.prompt}</p>
        </div>

        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>{video.duration}s</span>
          </div>
          <div className="flex items-center gap-2">
            <FileVideo className="w-4 h-4" />
            <span>{fileSizeMB} MB</span>
          </div>
        </div>
      </div>
    </div>
  );
}
