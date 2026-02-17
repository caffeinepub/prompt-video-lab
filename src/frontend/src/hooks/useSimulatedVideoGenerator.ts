import { useState, useCallback } from 'react';

export interface GeneratedVideo {
  id: string;
  prompt: string;
  blob: Blob;
  url: string;
  duration: number;
  timestamp: number;
}

export function useSimulatedVideoGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  const generateVideo = useCallback(async (prompt: string): Promise<GeneratedVideo> => {
    setIsGenerating(true);
    setProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      // Create canvas for video generation
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d')!;

      // Video settings
      const fps = 30;
      const duration = 5; // 5 seconds
      const totalFrames = fps * duration;

      // Setup MediaRecorder
      const stream = canvas.captureStream(fps);
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
        videoBitsPerSecond: 2500000,
      });

      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      // Start recording
      mediaRecorder.start();

      // Generate frames
      for (let frame = 0; frame < totalFrames; frame++) {
        const t = frame / totalFrames;

        // Animated gradient background
        const gradient = ctx.createLinearGradient(
          0,
          0,
          canvas.width,
          canvas.height
        );
        
        // Coral/orange animated gradient
        const hue1 = 15 + Math.sin(t * Math.PI * 2) * 10;
        const hue2 = 35 + Math.cos(t * Math.PI * 2) * 10;
        
        gradient.addColorStop(0, `hsl(${hue1}, 85%, 65%)`);
        gradient.addColorStop(0.5, `hsl(${hue2}, 75%, 55%)`);
        gradient.addColorStop(1, `hsl(${hue1 + 20}, 80%, 50%)`);

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Animated particles
        for (let i = 0; i < 20; i++) {
          const x = (canvas.width / 20) * i + Math.sin(t * Math.PI * 4 + i) * 50;
          const y = canvas.height / 2 + Math.cos(t * Math.PI * 3 + i * 0.5) * 100;
          const size = 3 + Math.sin(t * Math.PI * 6 + i) * 2;

          ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + Math.sin(t * Math.PI * 4 + i) * 0.2})`;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw prompt text with shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 4;

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 64px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Word wrap
        const maxWidth = canvas.width - 200;
        const words = prompt.split(' ');
        const lines: string[] = [];
        let currentLine = '';

        for (const word of words) {
          const testLine = currentLine + (currentLine ? ' ' : '') + word;
          const metrics = ctx.measureText(testLine);
          if (metrics.width > maxWidth && currentLine) {
            lines.push(currentLine);
            currentLine = word;
          } else {
            currentLine = testLine;
          }
        }
        if (currentLine) lines.push(currentLine);

        // Draw lines
        const lineHeight = 80;
        const startY = canvas.height / 2 - ((lines.length - 1) * lineHeight) / 2;
        
        lines.forEach((line, index) => {
          const y = startY + index * lineHeight;
          const scale = 1 + Math.sin(t * Math.PI * 2) * 0.05;
          ctx.save();
          ctx.translate(canvas.width / 2, y);
          ctx.scale(scale, scale);
          ctx.fillText(line, 0, 0);
          ctx.restore();
        });

        ctx.shadowColor = 'transparent';

        // Small branding
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.font = '20px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Prompt Video Studio', canvas.width / 2, canvas.height - 40);

        await new Promise((resolve) => setTimeout(resolve, 1000 / fps));
      }

      // Stop recording
      mediaRecorder.stop();

      clearInterval(progressInterval);
      setProgress(100);

      // Wait for all data
      const blob = await new Promise<Blob>((resolve) => {
        mediaRecorder.onstop = () => {
          resolve(new Blob(chunks, { type: 'video/webm' }));
        };
      });

      const url = URL.createObjectURL(blob);
      const id = `video-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      return {
        id,
        prompt,
        blob,
        url,
        duration,
        timestamp: Date.now(),
      };
    } finally {
      setIsGenerating(false);
      setProgress(0);
    }
  }, []);

  return {
    generateVideo,
    isGenerating,
    progress,
  };
}
