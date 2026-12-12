import { Heart, ChevronDown, Play, Pause, Crown, Lock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SkeletonGrid } from "@/components/ui/skeleton-loader";
import { useState, useEffect } from "react";
import { useLikedSongs } from "@/hooks/useLikedSongs";
import { usePremium } from "@/hooks/usePremium";
import { useAuth } from "@/hooks/useAuth";
import { PremiumFeature } from "./premium/PremiumFeature";
import { albums, songs, Song } from "@/data/songs";
import { useAudio } from "@/contexts/AudioContext";

export const Library = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [expandedAlbums, setExpandedAlbums] = useState<Record<string, boolean>>(
    () => Object.fromEntries(albums.map((album) => [album.id, true]))
  );
  const { toggleLikeSong, isLiked } = useLikedSongs();
  const { checkFeatureAccess, limits } = usePremium();
  const { isGuest } = useAuth();
  const { isPlaying, currentSong, playSong, playPlaylist, togglePlay } = useAudio();

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  const handleSongPlayPause = (songId: number) => {
    if (currentSong?.id === songId && isPlaying) {
      togglePlay();
    } else {
      playSong(songId);
    }
  };

  const handleAlbumPlayPause = (albumSongs: Song[]) => {
    const isAlbumPlaying = albumSongs.some((song) => song.id === currentSong?.id) && isPlaying;

    if (isAlbumPlaying) {
      togglePlay();
    } else if (albumSongs.length > 0) {
      // Start playing this album only
      playPlaylist(albumSongs.map((song) => song.id));
    }
  };

  const toggleAlbum = (albumId: string) => {
    setExpandedAlbums((current) => ({ ...current, [albumId]: !current[albumId] }));
  };

  const renderSongRow = (song: Song, index: number) => (
    <div
      key={song.id}
      className="glass-item group flex items-center justify-between p-3 rounded-lg cursor-pointer transform animate-fade-in gradient-mesh-2"
      style={{ animationDelay: `${index * 50}ms` }}
      onClick={() => handleSongPlayPause(song.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleSongPlayPause(song.id);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`${currentSong?.id === song.id && isPlaying ? 'Pause' : 'Play'} ${song.title}`}
    >
      <div className="absolute inset-0 gradient-shimmer opacity-0 group-hover:opacity-100 rounded-lg" />

      <div className="flex items-center gap-3 relative z-10">
        <Button
          variant="ghost"
          size="icon"
          aria-label={`${currentSong?.id === song.id && isPlaying ? 'Pause' : 'Play'} ${song.title}`}
          className={`h-8 w-8 rounded-full transition-all duration-300 backdrop-blur-sm ${
            currentSong?.id === song.id
              ? 'text-[#1EAEDB] bg-[#1EAEDB]/30 shadow-[0_0_15px_rgba(30,174,219,0.4)]'
              : 'text-[#F2FCE2] hover:text-[#1EAEDB] hover:bg-[#1EAEDB]/20 opacity-0 group-hover:opacity-100'
          }`}
          onClick={(e) => {
            e.stopPropagation();
            handleSongPlayPause(song.id);
          }}
        >
          {song.isPremium && !checkFeatureAccess('premiumContent') ? (
            <Lock className="h-4 w-4" />
          ) : currentSong?.id === song.id && isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
        </Button>
        <span className={`flex items-center gap-2 transition-all duration-300 ${
          currentSong?.id === song.id ? 'text-[#1EAEDB] font-medium' : 'text-[#F2FCE2] group-hover:text-[#FEF7CD]'
        }`}>
          {song.title}
          {song.isPremium && !checkFeatureAccess('premiumContent') && (
            <Crown className="h-3 w-3 text-yellow-500" />
          )}
        </span>
      </div>

      <div className="flex items-center gap-3 relative z-10">
        <span className="text-[#F2FCE2]/60 group-hover:text-[#F2FCE2]/90 transition-colors duration-300 text-sm font-mono">
          {song.duration || "0:00"}
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label={isLiked(song.id) ? `Remove ${song.title} from liked songs` : `Like ${song.title}`}
          className={`h-8 w-8 transition-all duration-300 opacity-30 group-hover:opacity-100 backdrop-blur-sm ${
            isLiked(song.id)
              ? 'text-red-500 hover:text-red-600 !opacity-100'
              : 'text-[#F2FCE2] hover:text-red-500'
          }`}
          onClick={(e) => {
            e.stopPropagation();
            toggleLikeSong(song.id);
          }}
        >
          <Heart
            className={`h-4 w-4 ${isLiked(song.id) ? 'fill-current' : ''}`}
          />
        </Button>
      </div>
    </div>
  );

  return (
    <section id="library" className="p-6 space-y-6">
      {albums.map((album) => {
        const albumSongs = songs.filter((song) => song.album === album.id);
        if (albumSongs.length === 0) return null;

        const isAlbumPlaying = albumSongs.some((song) => song.id === currentSong?.id) && isPlaying;
        const isExpanded = expandedAlbums[album.id] ?? true;

        return (
          <Card key={album.id} className="glass-card gradient-mesh-1 relative overflow-hidden">
            <div className="absolute inset-0 gradient-aurora opacity-50 animate-gentle-pulse pointer-events-none" />

            <CardContent className="p-6 relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold text-[#FEF7CD] relative flex items-center gap-2">
                    {album.title}
                    <div className="absolute -inset-1 bg-gradient-to-r from-[#1EAEDB]/20 via-transparent to-[#FEF7CD]/10 blur-sm -z-10 opacity-50" />
                  </h2>
                  {album.badge && (
                    <span className="rounded-full border border-white/15 px-2 py-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">
                      {album.badge}
                    </span>
                  )}
                  <div className="flex items-center gap-1 text-xs">
                    {/* Audio quality indicator removed */}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={isAlbumPlaying ? `Pause ${album.title}` : `Play ${album.title}`}
                    onClick={() => handleAlbumPlayPause(albumSongs)}
                    disabled={isLoading}
                    className={`h-8 w-8 rounded-full transition-all duration-300 backdrop-blur-sm ${
                      isAlbumPlaying
                        ? 'text-[#1EAEDB] bg-[#1EAEDB]/30 shadow-[0_0_20px_rgba(30,174,219,0.3)]'
                        : 'text-[#FEF7CD] hover:text-[#1EAEDB] hover:bg-[#1EAEDB]/20 hover:shadow-[0_0_15px_rgba(30,174,219,0.2)]'
                    }`}
                  >
                    {isAlbumPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={isExpanded ? `Collapse ${album.title}` : `Expand ${album.title}`}
                  aria-expanded={isExpanded}
                  onClick={() => toggleAlbum(album.id)}
                  className="h-8 w-8 text-[#FEF7CD] hover:text-[#1EAEDB] hover:bg-[#1EAEDB]/20 transition-all duration-300 backdrop-blur-sm"
                >
                  <ChevronDown
                    className={`h-5 w-5 transition-transform duration-300 ${
                      isExpanded ? 'rotate-180' : 'rotate-0'
                    }`}
                  />
                </Button>
              </div>

              {isExpanded && (
                <div className="space-y-2 animate-accordion-down">
                  {isLoading ? (
                    <SkeletonGrid count={albumSongs.length} className="animate-fade-in" />
                  ) : (
                    <>{albumSongs.map((song, index) => renderSongRow(song, index))}</>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
};
