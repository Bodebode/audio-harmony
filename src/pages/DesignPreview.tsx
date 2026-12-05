import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Heart,
  Home,
  Library as LibraryIcon,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { songs } from "@/data/songs";
import { cn } from "@/lib/utils";

type DirectionId = "midnight" | "heritage" | "ivory";

interface Direction {
  id: DirectionId;
  number: string;
  name: string;
  shortName: string;
  description: string;
  note: string;
  qualities: string[];
}

const directions: Direction[] = [
  {
    id: "midnight",
    number: "01",
    name: "Midnight Cyan",
    shortName: "Midnight",
    description: "A near-black canvas, crisp white type and the cyan AlkePlay already owns.",
    note: "Closest to your Spotify reference",
    qualities: ["Focused", "Familiar", "Artwork-first"],
  },
  {
    id: "heritage",
    number: "02",
    name: "Heritage Gold",
    shortName: "Heritage",
    description: "Warm charcoal, cream typography and gold details with a more editorial rhythm.",
    note: "More ownable and artist-led",
    qualities: ["Warm", "Distinctive", "Editorial"],
  },
  {
    id: "ivory",
    number: "03",
    name: "Gallery Ivory",
    shortName: "Gallery",
    description: "A light, quiet gallery where colourful artwork and dark typography do the work.",
    note: "A deliberate contrast to streaming apps",
    qualities: ["Calm", "Open", "Artistic"],
  },
];

const conceptClasses: Record<DirectionId, string> = {
  midnight: "concept-midnight",
  heritage: "concept-heritage",
  ivory: "concept-ivory",
};

const ConceptPhone = ({ direction }: { direction: Direction }) => {
  const [songIndex, setSongIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [liked, setLiked] = useState<number[]>([songs[0].id]);
  const [progress, setProgress] = useState(34);
  const [view, setView] = useState<"home" | "library">("home");

  const currentSong = songs[songIndex];
  const isHeritage = direction.id === "heritage";

  const selectSong = (index: number) => {
    setSongIndex(index);
    setPlaying(true);
    setProgress(0);
  };

  const previousSong = () => selectSong((songIndex - 1 + songs.length) % songs.length);
  const nextSong = () => selectSong((songIndex + 1) % songs.length);

  const toggleLiked = (songId: number) => {
    setLiked((current) =>
      current.includes(songId) ? current.filter((id) => id !== songId) : [...current, songId],
    );
  };

  return (
    <div
      className={cn(
        "concept-phone mx-auto flex h-[720px] w-full max-w-[350px] flex-col overflow-hidden rounded-[42px] border-4 border-concept-frame bg-concept-canvas text-concept-text",
        conceptClasses[direction.id],
      )}
    >
      <div className="flex items-center justify-between px-7 pb-2 pt-4 text-[11px] font-semibold tracking-wide">
        <span>9:41</span>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-concept-text" />
          <span className="h-2.5 w-4 rounded-sm border border-concept-text" />
        </div>
      </div>

      <header className="flex items-center justify-between px-6 pb-4 pt-2">
        <div>
          <p className={cn("text-xl font-bold tracking-tight", isHeritage && "font-serif font-medium")}>
            AlkePlay
          </p>
          <p className="mt-0.5 text-[10px] uppercase tracking-[0.24em] text-concept-muted">
            Bode Nathaniel
          </p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-concept-elevated text-xs font-semibold text-concept-accent">
          BN
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
        {view === "home" ? (
          <>
            <div className={cn("relative", isHeritage ? "px-7 py-3" : "pt-1")}>
              <img
                src={currentSong.artwork}
                alt={`${currentSong.title} artwork`}
                className={cn(
                  "aspect-square w-full border border-concept-border object-cover",
                  isHeritage ? "rounded-full" : "rounded-[26px]",
                )}
              />
              <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-concept-nav px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-concept-text">
                Alkebulan · Album
              </span>
            </div>

            <div className="mt-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-concept-accent">
                  Now playing
                </p>
                <h2 className={cn("mt-1 truncate text-2xl font-bold", isHeritage && "font-serif font-medium")}>
                  {currentSong.title}
                </h2>
                <p className="mt-1 truncate text-xs text-concept-muted">{currentSong.artist}</p>
              </div>
              <button
                type="button"
                aria-label={liked.includes(currentSong.id) ? `Unlike ${currentSong.title}` : `Like ${currentSong.title}`}
                aria-pressed={liked.includes(currentSong.id)}
                onClick={() => toggleLiked(currentSong.id)}
                className="mt-4 rounded-full p-2 text-concept-accent transition-colors hover:bg-concept-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-concept-accent"
              >
                <Heart className="h-5 w-5" fill={liked.includes(currentSong.id) ? "currentColor" : "none"} />
              </button>
            </div>

            <div className="mt-4">
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(event) => setProgress(Number(event.target.value))}
                aria-label={`${direction.name} preview song progress`}
                className="concept-range h-1 w-full cursor-pointer"
              />
              <div className="mt-1.5 flex justify-between text-[9px] text-concept-faint">
                <span>1:24</span>
                <span>4:08</span>
              </div>
            </div>

            <div className="mt-2 flex items-center justify-center gap-7">
              <button
                type="button"
                aria-label={`Previous song in ${direction.name} preview`}
                onClick={previousSong}
                className="rounded-full p-2 text-concept-muted transition-colors hover:text-concept-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-concept-accent"
              >
                <SkipBack className="h-5 w-5" fill="currentColor" />
              </button>
              <button
                type="button"
                aria-label={playing ? `Pause ${direction.name} preview` : `Play ${direction.name} preview`}
                onClick={() => setPlaying((current) => !current)}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-concept-accent text-concept-accent-foreground transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-concept-accent focus-visible:ring-offset-2 focus-visible:ring-offset-concept-canvas"
              >
                {playing ? <Pause className="h-5 w-5" fill="currentColor" /> : <Play className="ml-0.5 h-5 w-5" fill="currentColor" />}
              </button>
              <button
                type="button"
                aria-label={`Next song in ${direction.name} preview`}
                onClick={nextSong}
                className="rounded-full p-2 text-concept-muted transition-colors hover:text-concept-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-concept-accent"
              >
                <SkipForward className="h-5 w-5" fill="currentColor" />
              </button>
            </div>
          </>
        ) : (
          <div className="pt-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-concept-accent">Your music</p>
            <h2 className={cn("mt-1 text-2xl font-bold", isHeritage && "font-serif font-medium")}>Library</h2>
            <p className="mt-1 text-xs text-concept-muted">{songs.length} songs · Bode Nathaniel</p>
            <div className="mt-5 space-y-1.5">
              {songs.map((song, index) => (
                <div
                  key={song.id}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-2 py-2",
                    index === songIndex && "bg-concept-elevated",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => selectSong(index)}
                    aria-label={`Play ${song.title} in ${direction.name} preview`}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-concept-accent"
                  >
                    <img src={song.artwork} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate text-sm font-semibold", index === songIndex && "text-concept-accent")}>
                        {song.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-concept-muted">{song.artist}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleLiked(song.id)}
                    aria-label={liked.includes(song.id) ? `Unlike ${song.title}` : `Like ${song.title}`}
                    aria-pressed={liked.includes(song.id)}
                    className="rounded-full p-2 text-concept-muted hover:text-concept-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-concept-accent"
                  >
                    <Heart className="h-4 w-4" fill={liked.includes(song.id) ? "currentColor" : "none"} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <nav aria-label={`${direction.name} preview navigation`} className="grid grid-cols-2 border-t border-concept-border bg-concept-nav px-10 py-3">
        <button
          type="button"
          onClick={() => setView("home")}
          aria-current={view === "home" ? "page" : undefined}
          className={cn(
            "flex flex-col items-center gap-1 rounded-lg py-1 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-concept-accent",
            view === "home" ? "text-concept-accent" : "text-concept-muted",
          )}
        >
          <Home className="h-5 w-5" />
          Home
        </button>
        <button
          type="button"
          onClick={() => setView("library")}
          aria-current={view === "library" ? "page" : undefined}
          className={cn(
            "flex flex-col items-center gap-1 rounded-lg py-1 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-concept-accent",
            view === "library" ? "text-concept-accent" : "text-concept-muted",
          )}
        >
          <LibraryIcon className="h-5 w-5" />
          Library
        </button>
      </nav>
    </div>
  );
};

const DirectionDetails = ({ direction }: { direction: Direction }) => (
  <div className="mx-auto mt-6 max-w-[350px]">
    <div className="flex items-baseline gap-3">
      <span className="text-xs font-semibold tracking-[0.2em] text-studio-accent">{direction.number}</span>
      <h2 className="text-xl font-semibold text-studio-text">{direction.name}</h2>
    </div>
    <p className="mt-3 min-h-[60px] text-sm leading-5 text-studio-muted">{direction.description}</p>
    <p className="mt-3 text-xs font-medium text-studio-text">{direction.note}</p>
    <div className="mt-4 flex flex-wrap gap-2">
      {direction.qualities.map((quality) => (
        <span key={quality} className="rounded-full border border-studio-border px-3 py-1 text-[11px] text-studio-muted">
          {quality}
        </span>
      ))}
    </div>
  </div>
);

const DesignPreview = () => {
  const [activeId, setActiveId] = useState<DirectionId>("midnight");
  const activeDirection = directions.find((direction) => direction.id === activeId) ?? directions[0];

  return (
    <main className="min-h-screen bg-studio-canvas text-studio-text">
      <div className="mx-auto max-w-[1240px] px-5 py-6 sm:px-8 lg:px-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-studio-border pb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg text-sm text-studio-muted transition-colors hover:text-studio-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-studio-accent"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to AlkePlay
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-studio-border bg-studio-surface px-3 py-1.5 text-xs text-studio-muted">
            <Check className="h-3.5 w-3.5 text-studio-accent" />
            Concepts only · your app is unchanged
          </span>
        </header>

        <section className="mx-auto max-w-3xl py-10 text-center sm:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-studio-accent">AlkePlay design studio</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">One catalogue. Three moods.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-6 text-studio-muted sm:text-base">
            Try the controls, open the library and tap a song in each concept. Nothing here plays audio or changes your current app.
          </p>
        </section>

        <div className="mb-8 grid grid-cols-3 gap-2 rounded-2xl border border-studio-border bg-studio-surface p-1.5 md:hidden" role="group" aria-label="Choose a design concept">
          {directions.map((direction) => (
            <button
              key={direction.id}
              type="button"
              aria-pressed={activeId === direction.id}
              onClick={() => setActiveId(direction.id)}
              className={cn(
                "rounded-xl px-2 py-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-studio-accent",
                activeId === direction.id ? "bg-studio-active text-studio-active-foreground" : "text-studio-muted",
              )}
            >
              {direction.shortName}
            </button>
          ))}
        </div>

        <section className="md:hidden" aria-label={`${activeDirection.name} interactive concept`}>
          <ConceptPhone key={`mobile-${activeDirection.id}`} direction={activeDirection} />
          <DirectionDetails direction={activeDirection} />
        </section>

        <section className="hidden gap-8 md:grid md:grid-cols-2 xl:grid-cols-3" aria-label="Interactive design concepts">
          {directions.map((direction) => (
            <article key={direction.id}>
              <ConceptPhone direction={direction} />
              <DirectionDetails direction={direction} />
            </article>
          ))}
        </section>

        <footer className="mx-auto mt-14 max-w-2xl border-t border-studio-border pt-7 text-center">
          <p className="text-sm font-medium">The music and features stay exactly the same.</p>
          <p className="mt-2 text-xs leading-5 text-studio-muted">
            This comparison explores colour, typography and spacing only. Choose a direction before any changes are made to AlkePlay.
          </p>
        </footer>
      </div>
    </main>
  );
};

export default DesignPreview;
