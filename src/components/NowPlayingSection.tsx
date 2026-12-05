import { 
  Play, Pause, SkipBack, SkipForward, Volume2, Volume1, VolumeX, 
  Repeat, Repeat1, Heart, ChevronDown, ChevronUp
} from "lucide-react";
import { canControlVolume } from "@/lib/platform";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { useState, useEffect } from "react";
import { LyricsDisplay } from "./LyricsDisplay";
import { useAudio } from "@/contexts/AudioContext";
import { formatDuration } from "@/utils/formatDuration";
import { useGestures } from "@/hooks/useGestures";
import { useLikedSongs } from "@/hooks/useLikedSongs";
import { useToast } from "@/hooks/use-toast";

export const NowPlayingSection = () => {
  const [showLyrics, setShowLyrics] = useState(false);
  const { toast } = useToast();
  const { isLiked, toggleLikeSong } = useLikedSongs();

  // Get all audio state from context
  const { 
    isPlaying, 
    currentSong, 
    duration, 
    songProgress, 
    volume, 
    setVolume, 
    handleProgressChange, 
    togglePlay, 
    nextSong, 
    previousSong, 
    repeatMode, 
    setRepeatMode,
    audioRef
  } = useAudio();

  // Auto-retract lyrics when song changes or ends
  useEffect(() => {
    if (currentSong) {
      setShowLyrics(false);
    }
  }, [currentSong?.id]);

  useEffect(() => {
    const audio = audioRef?.current;
    if (audio) {
      const handleEnded = () => setShowLyrics(false);
      audio.addEventListener('ended', handleEnded);
      return () => audio.removeEventListener('ended', handleEnded);
    }
  }, [audioRef]);

  const cycleRepeatMode = () => {
    const modes = ["none", "all", "one"] as const;
    const currentIndex = modes.indexOf(repeatMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setRepeatMode(nextMode);
  };

  // Gesture controls for mobile
  const gestureRef = useGestures({
    onSwipeLeft: nextSong,
    onSwipeRight: previousSong,
    onSwipeUp: () => setShowLyrics(true),
    onSwipeDown: () => setShowLyrics(false)
  });

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getVolumeIcon = () => {
    const vol = volume[0];
    if (vol === 0) return VolumeX;
    if (vol < 50) return Volume1;
    return Volume2;
  };

  const getRepeatIcon = () => {
    if (repeatMode === "one") return Repeat1;
    return Repeat;
  };

  const handleLike = () => {
    if (currentSong) {
      toggleLikeSong(currentSong.id);
      toast({
        title: isLiked(currentSong.id) ? "Removed from liked songs" : "Added to liked songs",
        duration: 2000,
      });
    }
  };

  if (!currentSong) {
    return (
      <section className="p-6">
        <Card className="glass-card bg-gradient-to-br from-[#0A0A0A]/40 to-[#1A1A2E]/40 backdrop-blur-xl border border-white/10">
          <CardContent className="p-8">
            <div className="text-center text-muted-foreground">
              <h2 className="text-2xl font-bold mb-2">Now Playing</h2>
              <p>No song selected</p>
            </div>
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section id="now-playing-section" className="p-6">
      <Card className="glass-card bg-gradient-to-br from-[#0A0A0A]/40 to-[#1A1A2E]/40 backdrop-blur-xl border border-white/10">
        <CardContent className="p-5 md:p-8" ref={gestureRef as React.RefObject<HTMLDivElement>}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Side - Album Art and Song Info */}
            <div className="flex flex-col items-center">
              <div className="relative mb-6 w-full max-w-[22rem] md:max-w-[26rem]">
                <img
                  src={currentSong.artwork}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full scale-110 rounded-3xl object-cover opacity-50 blur-3xl"
                />
                <img
                  src={currentSong.artwork}
                  alt={currentSong.title}
                  className="relative aspect-square w-full rounded-2xl object-cover shadow-2xl"
                />
              </div>

              <div className="text-center">
                <h1 className="text-2xl md:text-3xl font-bold text-[#FEF7CD] mb-1">
                  {currentSong.title}
                </h1>
                <p className="text-base text-[#F2FCE2]/70">{currentSong.artist}</p>
              </div>
            </div>

            {/* Right Side - Controls and Progress */}
            <div className="flex flex-col justify-center space-y-6">
              {/* Progress Bar */}
              <div className="space-y-2">
                <Slider
                  aria-label="Song progress"
                  value={[songProgress]}
                  onValueChange={handleProgressChange}
                  max={100}
                  step={1}
                  className="w-full h-3"
                />
                <div className="flex justify-between text-sm text-[#F2FCE2]/70">
                  <span>{formatTime((duration * songProgress) / 100)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Main Controls */}
              <div className="flex items-center justify-center gap-4">
                <Button
                  variant="ghost"
                  size="lg"
                  aria-label={isLiked(currentSong.id) ? `Remove ${currentSong.title} from liked songs` : `Like ${currentSong.title}`}
                  onClick={handleLike}
                  className={`h-12 w-12 p-0 hover:bg-[#1EAEDB]/20 hover:text-[#1EAEDB] ${
                    isLiked(currentSong.id) ? 'text-red-500' : 'text-[#F2FCE2]/70'
                  }`}
                >
                  <Heart className={`h-6 w-6 ${isLiked(currentSong.id) ? 'fill-current' : ''}`} />
                </Button>

                <Button
                  variant="ghost"
                  size="lg"
                  aria-label="Previous song"
                  onClick={previousSong}
                  className="h-12 w-12 p-0 text-[#F2FCE2]/70 hover:bg-[#1EAEDB]/20 hover:text-[#1EAEDB]"
                >
                  <SkipBack className="h-6 w-6" />
                </Button>

                <Button
                  variant="ghost"
                  size="lg"
                  aria-label={isPlaying ? `Pause ${currentSong.title}` : `Play ${currentSong.title}`}
                  onClick={togglePlay}
                  className="h-16 w-16 p-0 bg-[#1EAEDB]/20 hover:bg-[#1EAEDB]/30 text-[#1EAEDB] rounded-full transition-all duration-300"
                >
                  {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8" />}
                </Button>

                <Button
                  variant="ghost"
                  size="lg"
                  aria-label="Next song"
                  onClick={nextSong}
                  className="h-12 w-12 p-0 text-[#F2FCE2]/70 hover:bg-[#1EAEDB]/20 hover:text-[#1EAEDB]"
                >
                  <SkipForward className="h-6 w-6" />
                </Button>

                <Button
                  variant="ghost"
                  size="lg"
                  aria-label={`Repeat mode: ${repeatMode}. Activate to change.`}
                  onClick={cycleRepeatMode}
                  className={`h-12 w-12 p-0 hover:bg-[#1EAEDB]/20 hover:text-[#1EAEDB] ${
                    repeatMode !== "none" ? 'text-[#1EAEDB]' : 'text-[#F2FCE2]/70'
                  }`}
                >
                  {(() => {
                    const RepeatIcon = getRepeatIcon();
                    return <RepeatIcon className="h-6 w-6" />;
                  })()}
                </Button>
              </div>

              {/* Volume Control */}
              {canControlVolume() && (
<div className="flex items-center gap-4 justify-center">
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={volume[0] === 0 ? "Unmute" : "Mute"}
                  onClick={() => setVolume(volume[0] === 0 ? [75] : [0])}
                  className="h-10 w-10 p-0 text-[#F2FCE2]/70 hover:bg-[#1EAEDB]/20 hover:text-[#1EAEDB]"
                >
                  {(() => {
                    const VolumeIcon = getVolumeIcon();
                    return <VolumeIcon className="h-5 w-5" />;
                  })()}
                </Button>
                <Slider
                  aria-label="Volume"
                  value={volume}
                  onValueChange={setVolume}
                  max={100}
                  step={1}
                  className="w-32 h-2"
                />
                <span className="text-sm text-[#F2FCE2]/70 min-w-[3ch]">
                  {volume[0]}
                </span>
              </div>

)}
              {/* Lyrics Toggle - Smaller and positioned in corner */}
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowLyrics(!showLyrics)}
                  className="text-[#F2FCE2]/50 hover:bg-[#1EAEDB]/10 hover:text-[#1EAEDB] px-2 py-1 text-xs h-8 opacity-60 hover:opacity-100 transition-opacity"
                  title={showLyrics ? "Hide Lyrics" : "Show Lyrics"}
                >
                  {showLyrics ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  <span className="ml-1">Lyrics</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Lyrics Section */}
          {showLyrics && (
            <div className="mt-8 pt-8 border-t border-white/10">
              <LyricsDisplay 
                isPlaying={isPlaying} 
                songId={currentSong.id} 
              />
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
};