import { Link, useNavigate } from '@tanstack/react-router';
import { Video, Sparkles } from 'lucide-react';
import LoginButton from '../auth/LoginButton';

export default function HeaderNav() {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center space-x-2 group">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center group-hover:shadow-coral-glow transition-shadow">
            <Video className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg hidden sm:inline-block">
            Prompt Video Studio
          </span>
        </Link>

        <nav className="flex items-center space-x-4">
          <button
            onClick={() => navigate({ to: '/generate' })}
            className="inline-flex items-center justify-center rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-6 shadow-lg hover:shadow-coral-glow"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Generate Video
          </button>
          <LoginButton />
        </nav>
      </div>
    </header>
  );
}
