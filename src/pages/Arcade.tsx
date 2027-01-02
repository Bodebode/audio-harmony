import { useState } from "react";
import { Blocks, Brain, Gamepad2, Ghost, Grid3X3, Hash, Layers, Music, Play, Puzzle, VolumeX, Worm } from "lucide-react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BrickBreakerGame } from "@/components/games/BrickBreakerGame";
import { ConnectFourGame } from "@/components/games/ConnectFourGame";
import { TicTacToeGame } from "@/components/games/TicTacToeGame";
import { MazeChaseGame } from "@/components/games/MazeChaseGame";
import { SnakeGame } from "@/components/games/SnakeGame";
import { BlockDropGame } from "@/components/games/BlockDropGame";
import { Twenty48Game } from "@/components/games/Twenty48Game";
import { SudokuGame } from "@/components/games/SudokuGame";
import { MemoryMatchGame } from "@/components/games/MemoryMatchGame";
import { ArcadeMusicPlayer } from "@/components/games/ArcadeMusicPlayer";
import { PressPopGame } from "@/components/games/PressPopGame";
import { useAudio } from "@/contexts/AudioContext";
import { songs } from "@/data/songs";

type GameId = "press-pop" | "maze-chase" | "brick-breaker" | "snake" | "block-drop" | "2048" | "memory-match" | "sudoku" | "connect-four" | "tic-tac-toe";

const gameTabs = [
  { id: "press-pop" as GameId, title: "Majestic Press Pop", icon: Music, description: "Catch, split, and multiply golden balls in three different play styles." },
  { id: "maze-chase" as GameId, title: "Maze Chase", icon: Ghost, description: "Collect every note and stay ahead of the chasers." },
  { id: "brick-breaker" as GameId, title: "Brick Breaker", icon: Layers, description: "Bounce, aim, and clear the wall." },
  { id: "snake" as GameId, title: "Snake", icon: Worm, description: "Collect notes and grow without crashing." },
  { id: "block-drop" as GameId, title: "Block Drop", icon: Blocks, description: "Stack falling blocks and clear full rows." },
  { id: "2048" as GameId, title: "2048", icon: Hash, description: "Slide and join matching tiles." },
  { id: "memory-match" as GameId, title: "Memory Match", icon: Brain, description: "Find every matching pair." },
  { id: "sudoku" as GameId, title: "Sudoku", icon: Puzzle, description: "Fill the grid with 1 to 9." },
  { id: "connect-four" as GameId, title: "Connect Four", icon: Gamepad2, description: "Connect four discs before the computer." },
  { id: "tic-tac-toe" as GameId, title: "Four to Win", icon: Grid3X3, description: "Four in a row wins, with a new board twist on every level." },
];

const Arcade = () => {
  const [activeGame, setActiveGame] = useState<GameId>("maze-chase");
  const { isPlaying, playPlaylist } = useAudio();
  const selectedGame = gameTabs.find(game => game.id === activeGame) ?? gameTabs[0];

  const startMusic = () => playPlaylist(songs.map(song => song.id));

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex-1 overflow-auto pb-8 md:pb-32">
          <Header />
          <main className="mx-auto max-w-5xl space-y-6 px-4 pb-8 md:px-6">
            <section className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-primary/15 p-2 text-primary"><Gamepad2 className="h-6 w-6" /></div>
                <h1 className="text-3xl font-bold text-foreground">AlkePlay Arcade</h1>
              </div>
              <p className="text-muted-foreground">Quiet games for your listening time.</p>
            </section>

            <Card className="glass-card border-primary/20">
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  {isPlaying ? <Music className="mt-0.5 h-5 w-5 shrink-0 text-primary" /> : <VolumeX className="mt-0.5 h-5 w-5 shrink-0 text-primary" />}
                  <div>
                    <p className="font-medium text-foreground">{isPlaying ? "Your soundtrack is playing." : "Soundtrack your game."}</p>
                    <p className="text-sm text-muted-foreground">Games stay silent, so your music can keep going without interruption.</p>
                  </div>
                </div>
                {!isPlaying && (
                  <Button onClick={startMusic} className="shrink-0"><Play className="h-4 w-4" /> Play a song</Button>
                )}
              </CardContent>
            </Card>

            <ArcadeMusicPlayer />

            <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Choose an arcade game">
              {gameTabs.map(game => {
                const Icon = game.icon;
                const selected = activeGame === game.id;
                return (
                  <button
                    key={game.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`game-panel-${game.id}`}
                    id={`game-tab-${game.id}`}
                    onClick={() => setActiveGame(game.id)}
                    className={`flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-3 text-center text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm ${
                      selected ? "border-primary bg-primary/15 text-primary" : "border-border bg-card text-muted-foreground hover:border-primary/60 hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{game.title}</span>
                  </button>
                );
              })}
            </div>

            <Card className="glass-card">
              <CardContent className="p-4 sm:p-6">
                <div className="mb-5">
                  <h2 className="text-xl font-semibold text-foreground">{selectedGame.title}</h2>
                  <p className="text-sm text-muted-foreground">{selectedGame.description}</p>
                </div>
                <div role="tabpanel" id={`game-panel-${activeGame}`} aria-labelledby={`game-tab-${activeGame}`}>
                  {activeGame === "press-pop" && <PressPopGame />}
                  {activeGame === "maze-chase" && <MazeChaseGame />}
                  {activeGame === "brick-breaker" && <BrickBreakerGame />}
                  {activeGame === "snake" && <SnakeGame />}
                  {activeGame === "block-drop" && <BlockDropGame />}
                  {activeGame === "2048" && <Twenty48Game />}
                  {activeGame === "memory-match" && <MemoryMatchGame />}
                  {activeGame === "sudoku" && <SudokuGame />}
                  {activeGame === "connect-four" && <ConnectFourGame />}
                  {activeGame === "tic-tac-toe" && <TicTacToeGame />}
                </div>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Arcade;
