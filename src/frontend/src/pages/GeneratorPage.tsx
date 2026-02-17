import { useState, useEffect } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useGetVideoHistory } from '../hooks/useQueries';
import RequireAuth from '../components/auth/RequireAuth';
import ProfileSetup from '../components/auth/ProfileSetup';
import PromptForm from '../components/generator/PromptForm';
import VideoPreview from '../components/generator/VideoPreview';
import DownloadButton from '../components/generator/DownloadButton';
import SharePanel from '../components/generator/SharePanel';
import VideoHistory from '../components/generator/VideoHistory';
import { useSimulatedVideoGenerator, type GeneratedVideo } from '../hooks/useSimulatedVideoGenerator';
import { Sparkles } from 'lucide-react';

export default function GeneratorPage() {
  return (
    <RequireAuth>
      <GeneratorContent />
    </RequireAuth>
  );
}

function GeneratorContent() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const { data: videoHistory } = useGetVideoHistory();
  const { generateVideo, isGenerating, progress } = useSimulatedVideoGenerator();
  const [generatedVideo, setGeneratedVideo] = useState<GeneratedVideo | null>(null);
  const [showProfileSetup, setShowProfileSetup] = useState(false);

  const isAuthenticated = !!identity;

  useEffect(() => {
    if (isAuthenticated && !profileLoading && isFetched && userProfile === null) {
      setShowProfileSetup(true);
    }
  }, [isAuthenticated, profileLoading, isFetched, userProfile]);

  const handleGenerate = async (prompt: string) => {
    try {
      const video = await generateVideo(prompt);
      setGeneratedVideo(video);
    } catch (error) {
      console.error('Generation error:', error);
    }
  };

  if (showProfileSetup) {
    return <ProfileSetup onComplete={() => setShowProfileSetup(false)} />;
  }

  return (
    <div className="container py-12 space-y-12">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
          <Sparkles className="w-4 h-4" />
          AI Video Generator
        </div>
        <h1 className="text-4xl md:text-5xl font-bold">
          Create Your Video
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Enter a prompt and watch AI bring your ideas to life
        </p>
      </div>

      {/* Main Generator */}
      <div className="max-w-4xl mx-auto space-y-8">
        <PromptForm
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          progress={progress}
        />

        {generatedVideo && (
          <div className="space-y-6 animate-fade-in">
            <VideoPreview video={generatedVideo} />
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <DownloadButton video={generatedVideo} />
              <SharePanel video={generatedVideo} />
            </div>
          </div>
        )}
      </div>

      {/* Video History */}
      {videoHistory && videoHistory.length > 0 && (
        <div className="max-w-6xl mx-auto">
          <VideoHistory history={videoHistory} />
        </div>
      )}
    </div>
  );
}
