import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAudio } from "@/contexts/AudioContext";

export const ArcadeMusicPlayer = () => {
  const { currentSong, isPlaying, songProgress, togglePlay, nextSong, previousSong } = useAudio();

  if (!currentSong) return null;

  return (
    <div className="pointer-events-none relative mx-auto w-full max-w-3xl md:fixed md:inset-x-3 md:bottom-3 md:left-[18rem] md:top-auto md:z-40">
      <div className="pointer-events-auto overflow-hidden rounded-2xl border border-border bg-card/95 shadow-2xl backdrop-blur-xl" role="region" aria-label="Arcade music player">
        <div className="h-1 bg-secondary">
          <div className="h-full bg-primary transition-[width] duration-300" style={{ width: `${Math.max(0, Math.min(100, songProgress))}%` }} />
        </div>
        <div className="flex items-center gap-3 p-3">
          <img src={currentSong.artwork} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">{currentSong.title}</p>
            <p className="truncate text-xs text-muted-foreground">{isPlaying ? "Playing while you play" : "Music paused"}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button variant="ghost" size="icon" aria-label="Previous song" onClick={previousSong} className="h-9 w-9">
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button size="icon" aria-label={isPlaying ? `Pause ${currentSong.title}` : `Play ${currentSong.title}`} onClick={togglePlay} className="h-10 w-10 rounded-full">
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" aria-label="Next song" onClick={nextSong} className="h-9 w-9">
              <SkipForward className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      <div className="sr-only" aria-live="polite">{isPlaying ? `${currentSong.title} is playing` : `${currentSong.title} is paused`}</div>
    </div>
  );
};
